package io.micronaut.eclipsestore.docs

import io.micronaut.context.annotation.Requires
import org.jspecify.annotations.NonNull
import org.jspecify.annotations.Nullable
import io.micronaut.eclipsestore.RootProvider
import io.micronaut.eclipsestore.annotations.StoreParams
import io.micronaut.eclipsestore.annotations.StoreReturn
import jakarta.inject.Singleton
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import org.eclipse.serializer.concurrency.XThreads
import java.util.UUID
import java.util.function.Supplier

@Requires(property = "customer.repository", value = "store")
//tag::clazz[]
@Singleton
open class CustomerRepositoryStoreImpl(private val rootProvider: RootProvider<Data>) // <1>
    : CustomerRepository {
    override fun save(customerSave: @Valid CustomerSave): Customer {
        return addCustomer(rootProvider.root().customers, customerSave)
    }

    override fun update(id : @NotBlank String,
                        customerSave: @Valid CustomerSave): Boolean {
        return updateCustomer(id, customerSave) != null
    }

    override fun findById(id: @NotBlank String): Customer? {
        return XThreads.executeSynchronized(Supplier {
            rootProvider.root().customers[id]?.let { Customer(it.id, it.firstName, it.lastName) } // <4>
        })
    }

    override fun deleteById(id: @NotBlank String) {
        removeCustomer(rootProvider.root().customers, id)
    }

    @StoreReturn // <2>
    open fun updateCustomer(id: String, customerSave: CustomerSave): Customer? {
        val c: Customer? = rootProvider.root().customers[id]
        return if (c != null) {
            c.firstName = customerSave.firstName
            c.lastName = customerSave.lastName
            c
        } else null
    }

    @StoreParams("customers") // <3>
    open fun addCustomer(customers: MutableMap<String, Customer>, customerSave: CustomerSave): Customer {
        val customer = Customer(
            UUID.randomUUID().toString(),
            customerSave.firstName,
            customerSave.lastName
        )
        customers[customer.id] = customer
        return customer
    }

    @StoreParams("customers") // <3>
    open fun removeCustomer(customers: MutableMap<String, Customer>, id: String) {
        customers.remove(id)
    }
}
//end::clazz[]
