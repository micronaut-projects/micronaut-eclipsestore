package io.micronaut.eclipsestore.docs

import io.micronaut.context.annotation.Requires
import org.jspecify.annotations.NonNull
import org.jspecify.annotations.Nullable
import io.micronaut.eclipsestore.RootProvider
import io.micronaut.eclipsestore.annotations.StoreParams
import io.micronaut.eclipsestore.annotations.StoreReturn
import jakarta.inject.Singleton
import org.eclipse.serializer.concurrency.XThreads
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull

import java.util.function.Supplier

@Requires(property = "customer.repository", value = "store")
//tag::clazz[]
@Singleton
class CustomerRepositoryStoreImpl implements CustomerRepository {

    private final RootProvider<Data> rootProvider

    CustomerRepositoryStoreImpl(RootProvider<Data> rootProvider) { // <1>
        this.rootProvider = rootProvider
    }

    @Override
    @NonNull
    Customer save(@NonNull @NotNull @Valid CustomerSave customerSave) {
        return addCustomer(rootProvider.root().customers, customerSave)
    }

    @Override
    boolean update(@NonNull @NotBlank String id,
                   @NonNull @NotNull @Valid CustomerSave customerSave) {
        updateCustomer(id, customerSave) != null
    }

    @Override
    @NonNull
    Optional<Customer> findById(@NonNull @NotBlank String id) {
        XThreads.executeSynchronized(new Supplier<Optional<Customer>>() {
            @Override
            Optional<Customer> get() {
                Customer c = rootProvider.root().customers[id]
                Optional.ofNullable(c)
                    .map(it -> new Customer(it.id, it.firstName, it.lastName)) // <4>
            }
        })
    }

    @Override
    void deleteById(@NonNull @NotBlank String id) {
        removeCustomer(rootProvider.root().customers, id)
    }

    @StoreReturn // <2>
    @Nullable
    protected Customer updateCustomer(@NonNull String id,
                                      @NonNull CustomerSave customerSave) {
        Customer c = rootProvider.root().customers[id]
        if (c != null) {
            c.with {
                firstName = customerSave.firstName
                lastName = customerSave.lastName
            }
            return c
        }
        null
    }

    @StoreParams("customers") // <3>
    protected Customer addCustomer(@NonNull Map<String, Customer> customers,
                                   @NonNull CustomerSave customerSave) {
        Customer customer = new Customer(UUID.randomUUID().toString(),
            customerSave.firstName,
            customerSave.lastName)
        customers[customer.id] = customer
        customer
    }

    @StoreParams("customers") // <3>
    protected void removeCustomer(@NonNull Map<String, Customer> customers,
                                  @NonNull String id) {
        customers.remove(id)
    }
}
//end::clazz[]
