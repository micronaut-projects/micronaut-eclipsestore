import { Serdeable } from "java:io.micronaut.serde.annotation";
import { NotBlank } from "java:jakarta.validation.constraints";

@Serdeable
export class CustomerSave {
    @NotBlank
    firstName: string;

    lastName: string | null;

    constructor(firstName: string, lastName: string | null) {
        this.firstName = firstName;
        this.lastName = lastName;
    }
}
