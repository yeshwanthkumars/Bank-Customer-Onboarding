package com.bank.customer.onboarding.auth.respository;

import com.bank.customer.onboarding.auth.entity.StaffUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StaffUserRepository extends JpaRepository<StaffUser, Integer> {
    Optional<StaffUser> findByLoginId(String loginId);
}
