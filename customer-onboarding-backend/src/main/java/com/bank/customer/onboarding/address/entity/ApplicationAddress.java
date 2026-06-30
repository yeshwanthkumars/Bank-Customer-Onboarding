package com.bank.customer.onboarding.address.entity;


import com.bank.customer.onboarding.common.entity.BaseEntity;
import com.bank.customer.onboarding.common.enums.AddressType;
import com.bank.customer.onboarding.kyc.entity.CustomerApplication;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "application_address")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationAddress
        extends BaseEntity {

    @Id
    @GeneratedValue(
            strategy = GenerationType.IDENTITY
    )
    private Long id;

    @ManyToOne(
            fetch = FetchType.LAZY
    )
    @JoinColumn(
            name = "application_id",
            nullable = false
    )
    private CustomerApplication application;

    @Enumerated(
            EnumType.STRING
    )
    @Column(
            name = "address_type",
            nullable = false
    )
    private AddressType addressType;

    @Column(
            name = "address_line1"
    )
    private String addressLine1;

    @Column(
            name = "address_line2"
    )
    private String addressLine2;

    private String city;

    private String state;

    private String country;

    private String pincode;
}
