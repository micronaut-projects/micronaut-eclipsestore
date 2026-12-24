import type { Customer } from "java:io.micronaut.eclipsestore.docs";
import type { CustomerSave } from "./CustomerSave";

export interface CustomerRepository {

    save(customerSave: CustomerSave): Customer;

    update(id: string, customerSave: CustomerSave): void;

    findById(id: string): Customer | null;

    deleteById(id: string): void;
}
