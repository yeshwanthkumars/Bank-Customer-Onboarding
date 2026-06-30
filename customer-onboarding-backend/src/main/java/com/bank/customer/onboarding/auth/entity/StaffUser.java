package com.bank.customer.onboarding.auth.entity;

import com.bank.customer.onboarding.common.entity.BaseEntity;
import com.bank.customer.onboarding.common.enums.Role;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "staff_user")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StaffUser extends BaseEntity {

    @Id
    @Column(name = "staff_id")
    private String staffId;

    @Column(
            name = "login_id",
            nullable = false,
            unique = true
    )
    private String loginId;

    @Column(nullable = false)
    private String password;

    @Column(name = "first_name")
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    private String email;

    @Enumerated(EnumType.STRING)
    private Role role;

    private Boolean active;
}
