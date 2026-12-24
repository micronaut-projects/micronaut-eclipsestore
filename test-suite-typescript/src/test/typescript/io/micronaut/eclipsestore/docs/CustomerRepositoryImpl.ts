import { Requires } from "java:io.micronaut.context.annotation";
import { Customer, type Data } from "java:io.micronaut.eclipsestore.docs";
import { Singleton } from "java:jakarta.inject";
import { Valid } from "java:jakarta.validation";
import { NotBlank } from "java:jakarta.validation.constraints";
import type { Supplier } from "java:java.util.function";
import { XThreads } from "java:org.eclipse.serializer.concurrency";
import { StorageManager } from "java:org.eclipse.store.storage.types";
import type { CustomerRepository } from "./CustomerRepository";
import { CustomerSave } from "./CustomerSave";

@Requires({ property: "customer.repository", value: "embedded-storage-manager" })
// tag::clazz[]
@Singleton
export class CustomerRepositoryImpl implements CustomerRepository {

    constructor(private readonly storageManager: StorageManager) { // <1>
    }

    save(@Valid customerSave: CustomerSave): Customer {
        return XThreads.executeSynchronized(new Synchronized(() => { // <2>
            const id = crypto.randomUUID();
            const customer = new Customer(id, customerSave.firstName, customerSave.lastName);
            this.data().getCustomers().put(id, customer);
            this.storageManager.store(this.data().getCustomers()); // <3>
            return customer;
        }));
    }

    update(@NotBlank id: string, @Valid customerSave: CustomerSave): boolean {
        return XThreads.executeSynchronized(new Synchronized(() => { // <2>
            const customer = this.data().getCustomers().get(id);
            if (!customer) {
                return false;
            }
            customer.setFirstName(customerSave.firstName);
            customer.setLastName(customerSave.lastName);
            this.storageManager.store(customer); // <3>
            return true;
        }));
    }

    findById(@NotBlank id: string): Customer | null {
        return XThreads.executeSynchronized(new Synchronized(() => { // <2>
            const customer = this.data().getCustomers().get(id);
            return customer && new Customer(customer.getId(), customer.getFirstName(), customer.getLastName()); // <4>
        }));
    }

    deleteById(@NotBlank id: string): void {
        XThreads.executeSynchronized(new Synchronized(() => { // <2>
            this.data().getCustomers().remove(id);
            this.storageManager.store(this.data().getCustomers()); // <3>
        }));
    }

    private data(): Data {
        return this.storageManager.root() as Data;
    }
}

/** What XThreads runs: it takes a Supplier or a Runnable, so a function alone does not say which. */
export class Synchronized<T> implements Supplier<T> {

    constructor(private readonly action: () => T) {
    }

    get(): T {
        return this.action();
    }
}
// end::clazz[]
