package com.gastos.repository;

import com.gastos.model.Category;
import com.gastos.model.TransactionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CategoryRepository extends JpaRepository<Category, UUID> {

    @Query("SELECT c FROM Category c WHERE c.isDefault = true OR c.user.id = :userId")
    List<Category> findAllByUserIdOrDefault(@Param("userId") UUID userId);

    @Query("SELECT c FROM Category c WHERE (c.isDefault = true OR c.user.id = :userId) AND c.type = :type")
    List<Category> findAllByUserIdOrDefaultAndType(@Param("userId") UUID userId, @Param("type") TransactionType type);

    List<Category> findByUserId(UUID userId);

    List<Category> findByIsDefaultTrue();

    long countByUserId(UUID userId);
}
