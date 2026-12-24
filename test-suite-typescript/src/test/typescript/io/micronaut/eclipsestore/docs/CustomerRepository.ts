import type { Customer } from "java:io.micronaut.eclipsestore.docs";
import type { CustomerSave } from "./CustomerSave";

export interface CustomerRepository {

    save(customerSave: CustomerSave): Customer;

    /** @returns false if there is no customer with that id */
    update(id: string, customerSave: CustomerSave): boolean;

    findById(id: string): Customer | null;

    deleteById(id: string): void;
}
