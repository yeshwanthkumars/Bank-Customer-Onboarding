package com.bank.customer.onboarding.review.repository;

import com.bank.customer.onboarding.review.entity.KycReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface KycReviewRepository extends JpaRepository<
        KycReview,
        Long> {
}
