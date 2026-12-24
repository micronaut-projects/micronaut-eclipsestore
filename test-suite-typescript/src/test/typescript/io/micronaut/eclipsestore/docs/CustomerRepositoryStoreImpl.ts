import { Requires } from "java:io.micronaut.context.annotation";
import { RootProvider } from "java:io.micronaut.eclipsestore";
import { StoreParams, StoreReturn } from "java:io.micronaut.eclipsestore.annotations";
import { Customer, Data } from "java:io.micronaut.eclipsestore.docs";
import { Singleton } from "java:jakarta.inject";
import { Valid } from "java:jakarta.validation";
import { NotBlank } from "java:jakarta.validation.constraints";
import type { Map } from "java:java.util";
import { XThreads } from "java:org.eclipse.serializer.concurrency";
import type { CustomerRepository } from "./CustomerRepository";
import { Synchronized } from "./CustomerRepositoryImpl";
import { CustomerSave } from "./CustomerSave";

@Requires({ property: "customer.repository", value: "store" })
// tag::clazz[]
@Singleton
export class CustomerRepositoryStoreImpl implements CustomerRepository {

    constructor(private readonly rootProvider: RootProvider<Data>) { // <1>
    }

    save(@Valid customerSave: CustomerSave): Customer {
        return this.addCustomer(this.rootProvider.root().getCustomers(), customerSave);
    }

    update(@NotBlank id: string, @Valid customerSave: CustomerSave): boolean {
        return this.updateCustomer(id, customerSave) !== null;
    }

    findById(@NotBlank id: string): Customer | null {
        return XThreads.executeSynchronized(new Synchronized(() => {
            const customer = this.rootProvider.root().getCustomers().get(id);
            return customer && new Customer(customer.getId(), customer.getFirstName(), customer.getLastName()); // <4>
        }));
    }

    deleteById(@NotBlank id: string): void {
        this.removeCustomer(this.rootProvider.root().getCustomers(), id);
    }

    @StoreReturn // <2>
    updateCustomer(id: string, customerSave: CustomerSave): Customer | null {
        const customer = this.rootProvider.root().getCustomers().get(id);
        if (customer != null) {
            customer.setFirstName(customerSave.firstName);
            customer.setLastName(customerSave.lastName);
        }
        return customer;
    }

    @StoreParams("customers") // <3>
    addCustomer(customers: Map<string, Customer>, customerSave: CustomerSave): Customer {
        const customer = new Customer(crypto.randomUUID(), customerSave.firstName, customerSave.lastName);
        customers.put(customer.getId(), customer);
        return customer;
    }

    @StoreParams("customers") // <3>
    removeCustomer(customers: Map<string, Customer>, id: string): void {
        customers.remove(id);
    }
}
// end::clazz[]
