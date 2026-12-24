import type { Customer } from "java:io.micronaut.eclipsestore.docs";
import { HttpHeaders, HttpResponse, HttpStatus } from "java:io.micronaut.http";
import { Body, Controller, Delete, Get, Patch, PathVariable, Post, Status } from "java:io.micronaut.http.annotation";
import { UriBuilder } from "java:io.micronaut.http.uri";
import { TaskExecutors } from "java:io.micronaut.scheduling";
import { ExecuteOn } from "java:io.micronaut.scheduling.annotation";
import { Valid } from "java:jakarta.validation";
import type { CustomerRepository } from "./CustomerRepository";
import { CustomerSave } from "./CustomerSave";

@Controller("/customer")
@ExecuteOn(TaskExecutors.BLOCKING)
export class CustomerController {

    constructor(private readonly repository: CustomerRepository) {
    }

    @Post
    save(@Valid @Body customerSave: CustomerSave): HttpResponse<any> {
        const customer = this.repository.save(customerSave);
        return HttpResponse.created(UriBuilder.of("/customer").path(customer.getId()).build());
    }

    @Patch("/{id}")
    update(@PathVariable id: string, @Valid @Body customer: CustomerSave): HttpResponse<any> {
        if (!this.repository.update(id, customer)) {
            return HttpResponse.notFound();
        }
        return HttpResponse.ok()
            .header(HttpHeaders.LOCATION, UriBuilder.of("/customer").path(id).build().toString());
    }

    @Get("/{id}")
    show(@PathVariable id: string): Customer | null {
        return this.repository.findById(id);
    }

    @Delete("/{id}")
    @Status(HttpStatus.NO_CONTENT)
    delete(@PathVariable id: string): void {
        this.repository.deleteById(id);
    }
}
