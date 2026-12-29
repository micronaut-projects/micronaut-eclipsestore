import { ApplicationContext } from "java:io.micronaut.context";
import { Customer } from "java:io.micronaut.eclipsestore.docs";
import { HttpHeaders, HttpRequest, HttpStatus, type HttpResponse } from "java:io.micronaut.http";
import { HttpClient } from "java:io.micronaut.http.client";
import { HttpClientResponseException } from "java:io.micronaut.http.client.exceptions";
import { EmbeddedServer } from "java:io.micronaut.runtime.server";
import { MicronautTest } from "java:io.micronaut.test.extensions.junit5.annotation";
import { Assertions, Test } from "java:org.junit.jupiter.api";
import { CustomerSave } from "./CustomerSave";

@MicronautTest
export class CustomerControllerTest {

    @Test
    async testCrud(): Promise<void> {
        for (const repository of ["store", "embedded-storage-manager"]) {
            await this.verifyCrud(repository);
        }
    }

    private async verifyCrud(repository: string): Promise<void> {
        const properties = {
            "customer.repository": repository,
            "eclipsestore.storage.main.root-class": "io.micronaut.eclipsestore.docs.Data",
            "eclipsestore.storage.main.storage-directory": `build/eclipsestore-${crypto.randomUUID()}`
        };

        const [sergio, tim] = await this.withServer(properties, async client => {
            const locations = [await this.create(client, "Sergio"), await this.create(client, "Tim")];
            await this.assertCustomer(client, locations[0], "Sergio", null);
            await this.assertNotFound(client, HttpRequest.PATCH("/customer/unknown", new CustomerSave("Nobody", null)));
            return locations;
        });

        // the customers are still there after a restart
        await this.withServer(properties, async client => {
            await this.assertCustomer(client, sergio, "Sergio", null);

            const response = await this.first(client.exchange(
                HttpRequest.PATCH(sergio, new CustomerSave("Sergio", "del Amo"))));
            Assertions.assertEquals(HttpStatus.OK, response.status());
            Assertions.assertEquals(sergio, response.getHeaders().get(HttpHeaders.LOCATION));
        });

        // and so is the change of a customer
        await this.withServer(properties, async client => {
            await this.assertCustomer(client, sergio, "Sergio", "del Amo");

            await this.delete(client, sergio);
        });

        // and a deleted customer remains gone
        await this.withServer(properties, async client => {
            await this.assertNotFound(client, HttpRequest.GET(sergio));
            await this.assertCustomer(client, tim, "Tim", null);

            await this.delete(client, tim);
        });
    }

    private async withServer<T>(properties: Record<string, string>,
                                action: (client: HttpClient) => Promise<T>): Promise<T> {
        const server = ApplicationContext.run(EmbeddedServer, properties);
        try {
            const client = server.getApplicationContext().createBean(HttpClient, server.getURL());
            try {
                return await action(client);
            } finally {
                client.close();
            }
        } finally {
            server.close();
        }
    }

    private async create(client: HttpClient, firstName: string): Promise<string> {
        const response = await this.first(client.exchange(HttpRequest.POST("/customer", { firstName })));
        Assertions.assertEquals(HttpStatus.CREATED, response.status());
        return response.getHeaders().get(HttpHeaders.LOCATION)!;
    }

    private async assertCustomer(client: HttpClient, location: string, firstName: string,
                                 lastName: string | null): Promise<void> {
        const response = await this.first(client.exchange(HttpRequest.GET(location), Customer));
        Assertions.assertEquals(HttpStatus.OK, response.status());
        const customer = response.body()!;
        Assertions.assertEquals(firstName, customer.getFirstName());
        Assertions.assertTrue(customer.getLastName() === lastName);
    }

    private async delete(client: HttpClient, location: string): Promise<void> {
        const response = await this.first(client.exchange(HttpRequest.DELETE(location)));
        Assertions.assertEquals(HttpStatus.NO_CONTENT, response.status());
        await this.assertNotFound(client, HttpRequest.GET(location));
    }

    private async assertNotFound(client: HttpClient, request: HttpRequest<any>): Promise<void> {
        try {
            await this.first(client.exchange(request));
        } catch (e) {
            Assertions.assertTrue(e instanceof HttpClientResponseException);
            Assertions.assertEquals(HttpStatus.NOT_FOUND, (e as HttpClientResponseException).getStatus());
            return;
        }
        Assertions.fail("the customer should not be found");
    }

    /** A client that a test creates hands out publishers. */
    private async first<T>(publisher: AsyncIterable<HttpResponse<T>>): Promise<HttpResponse<T>> {
        for await (const response of publisher) {
            return response;
        }
        throw new Error("no response");
    }
}
