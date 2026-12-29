import uuid
from collections.abc import Callable
from typing import Any

from micronaut.context import ApplicationContext
from micronaut.http import HttpRequest, HttpStatus
from micronaut.http.client import BlockingHttpClient, HttpClient
from micronaut.http.client.exceptions import HttpClientResponseException
from micronaut.runtime.server import EmbeddedServer
from micronaut.test.extensions.junit5.annotation import MicronautTest
from micronaut.eclipsestore.examples import Customer
from org.junit.jupiter.api import Test

from .CustomerSave import CustomerSave


@MicronautTest
class CustomerControllerTest:

    @Test
    def test_crud(self) -> None:
        for customer_repository_implementation in ["store", "embedded-storage-manager"]:
            self.verify_crud_with_eclipse_store(customer_repository_implementation)

    def verify_crud_with_eclipse_store(self, customer_repository_implementation: str) -> None:
        properties = {
            "customer.repository": customer_repository_implementation,
            "eclipsestore.storage.main.root-class": "io.micronaut.eclipsestore.examples.Data",
            "eclipsestore.storage.main.storage-directory": "build/eclipsestore-" + str(uuid.uuid4()),
        }

        def create_customers(client: BlockingHttpClient) -> tuple[str, str]:
            locations = (self.create(client, "Sergio"), self.create(client, "Tim"))
            self.assert_customer(client, locations[0], "Sergio", None)
            self.assert_not_found(client, HttpRequest.PATCH("/customer/unknown", CustomerSave("Nobody")))
            return locations

        sergio, tim = self.with_server(properties, create_customers)

        # The customers are still there after a restart
        def update_sergio(client: BlockingHttpClient) -> None:
            self.assert_customer(client, sergio, "Sergio", None)

            response = client.exchange(HttpRequest.PATCH(sergio, CustomerSave("Sergio", "del Amo")))
            assert response.status() == HttpStatus.OK
            assert response.getHeaders().get("Location") == sergio

        self.with_server(properties, update_sergio)

        # And so is the change of a customer
        def delete_sergio(client: BlockingHttpClient) -> None:
            self.assert_customer(client, sergio, "Sergio", "del Amo")
            self.delete(client, sergio)

        self.with_server(properties, delete_sergio)

        # And a deleted customer remains gone
        def verify_sergio_is_gone(client: BlockingHttpClient) -> None:
            self.assert_not_found(client, HttpRequest.GET(sergio))
            self.assert_customer(client, tim, "Tim", None)
            self.delete(client, tim)

        self.with_server(properties, verify_sergio_is_gone)

    @staticmethod
    def with_server(properties: dict[str, object], action: Callable[[BlockingHttpClient], Any]) -> Any:
        server = ApplicationContext.run(EmbeddedServer, properties)
        try:
            client = server.getApplicationContext().createBean(HttpClient, server.getURL()).toBlocking()
            try:
                return action(client)
            finally:
                client.close()
        finally:
            server.close()

    @staticmethod
    def create(client: BlockingHttpClient, first_name: str) -> str:
        response = client.exchange(HttpRequest.POST("/customer", {"firstName": first_name}))
        assert response.status() == HttpStatus.CREATED
        location = response.getHeaders().get("Location")
        assert location is not None
        return location

    @staticmethod
    def assert_customer(client: BlockingHttpClient, location: str, first_name: str, last_name: str | None) -> None:
        response = client.exchange(HttpRequest.GET(location), Customer)
        assert response.status() == HttpStatus.OK
        customer = response.body()
        assert customer.getFirstName() == first_name
        assert customer.getLastName() == last_name

    @staticmethod
    def delete(client: BlockingHttpClient, location: str) -> None:
        response = client.exchange(HttpRequest.DELETE(location))
        assert response.status() == HttpStatus.NO_CONTENT
        CustomerControllerTest.assert_not_found(client, HttpRequest.GET(location))

    @staticmethod
    def assert_not_found(client: BlockingHttpClient, request: HttpRequest) -> None:
        try:
            client.exchange(request)
        except HttpClientResponseException as e:
            assert e.getStatus() == HttpStatus.NOT_FOUND
        else:
            assert False, "the customer should not be found"
