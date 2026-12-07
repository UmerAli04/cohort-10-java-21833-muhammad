package com.umer.contactmanagement.repository;

import com.umer.contactmanagement.entity.Contact;
import com.umer.contactmanagement.entity.ContactEmail;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ContactRepository extends JpaRepository<Contact, Long> {

    Optional<Contact> findByIdAndUser_Id(Long id, Long userId);

    Page<Contact> findAllByUser_Id(Long userId, Pageable pageable);

    @Query("""
            SELECT c FROM Contact c
            WHERE c.user.id = :userId
            AND (
                LOWER(c.firstName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(c.lastName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(c.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR EXISTS (
                    SELECT e.id FROM ContactEmail e
                    WHERE e.contact = c
                    AND LOWER(e.emailAddress)
                        LIKE LOWER(CONCAT('%', :keyword, '%'))
                )
            )
            """)
    Page<Contact> searchByUserId(
            @Param("userId") Long userId,
            @Param("keyword") String keyword,
            Pageable pageable);

}
