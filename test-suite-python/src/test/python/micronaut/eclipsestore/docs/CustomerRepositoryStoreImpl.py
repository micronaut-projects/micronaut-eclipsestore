import uuid
from typing import Annotated

from jakarta.inject import Singleton
from jakarta.validation import Valid
from jakarta.validation.constraints import NotBlank, NotNull
from java.util import Map
from micronaut.context.annotation import Requires
from micronaut.eclipsestore import RootProvider
from micronaut.eclipsestore.annotations import StoreParams, StoreReturn
from micronaut.eclipsestore.examples import Customer, Data
from org.eclipse.serializer.concurrency import XThreads

from .CustomerRepository import CustomerRepository
from .CustomerSave import CustomerSave


@Requires(property="customer.repository", value="store")
# tag::clazz[]
@Singleton
class CustomerRepositoryStoreImpl(CustomerRepository):

    def __init__(self, root_provider: RootProvider[Data]):  # <1>
        self.root_provider = root_provider

    def save(self, customer_save: Annotated[CustomerSave, NotNull, Valid]) -> Customer:
        return self.add_customer(self.root_provider.root().getCustomers(), customer_save)

    def update(self, id: Annotated[str, NotBlank],
               customer_save: Annotated[CustomerSave, NotNull, Valid]) -> bool:
        return self.update_customer(id, customer_save) is not None

    def find_by_id(self, id: Annotated[str, NotBlank]) -> Customer | None:
        def find() -> Customer | None:
            c = self.root_provider.root().getCustomers().get(id)
            return Customer(c.getId(), c.getFirstName(), c.getLastName()) if c is not None else None  # <4>
        return XThreads.executeSynchronized(find)

    def delete_by_id(self, id: Annotated[str, NotBlank]) -> None:
        self.remove_customer(self.root_provider.root().getCustomers(), id)

    @StoreReturn  # <2>
    def update_customer(self, id: str, customer_save: CustomerSave) -> Customer | None:
        c = self.root_provider.root().getCustomers().get(id)
        if c is not None:
            c.setFirstName(customer_save.firstName)
            c.setLastName(customer_save.lastName)
            return c
        return None

    @StoreParams("customers")  # <3>
    def add_customer(self, customers: Map[str, Customer], customer_save: CustomerSave) -> Customer:
        customer = Customer(str(uuid.uuid4()), customer_save.firstName, customer_save.lastName)
        customers.put(customer.getId(), customer)
        return customer

    @StoreParams("customers")  # <3>
    def remove_customer(self, customers: Map[str, Customer], id: str) -> None:
        customers.remove(id)
# end::clazz[]
