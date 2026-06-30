package com.bank.customer.onboarding.customer.entity;


import com.bank.customer.onboarding.common.entity.BaseEntity;
import com.bank.customer.onboarding.kyc.entity.CustomerApplication;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "customer")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Customer
        extends BaseEntity {

    @Id
    @GeneratedValue(
            strategy = GenerationType.IDENTITY
    )
    private Long id;

    @Column(
            name = "customer_id",
            nullable = false,
            unique = true
    )
    private String customerId;

    @OneToOne
    @JoinColumn(
            name = "application_id"
    )
    private CustomerApplication application;

    @Column(
            name = "mobile_number"
    )
    private String mobileNumber;

    @Column(
            name = "aadhaar_number"
    )
    private String aadhaarNumber;

    @Column(
            name = "pan_number"
    )
    private String panNumber;

    @Column(
            name = "first_name"
    )
    private String firstName;

    @Column(
            name = "last_name"
    )
    private String lastName;

    private String email;

    @Column(
            name = "customer_status"
    )
    private String customerStatus;
}
