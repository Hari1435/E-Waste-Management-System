package com.example.E_Waste.Management.repository;

import com.example.E_Waste.Management.entity.FAQ;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FAQRepository extends JpaRepository<FAQ, Long> {
    
    List<FAQ> findByActiveOrderByPriorityDescCreatedAtAsc(Boolean active);
    
    List<FAQ> findByCategoryAndActiveOrderByPriorityDescCreatedAtAsc(String category, Boolean active);
    
    @Query("SELECT f FROM FAQ f WHERE f.active = true AND " +
           "(LOWER(f.question) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(f.answer) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "EXISTS (SELECT k FROM f.keywords k WHERE LOWER(k) LIKE LOWER(CONCAT('%', :keyword, '%')))) " +
           "ORDER BY f.priority DESC, f.createdAt ASC")
    List<FAQ> findByKeywordSearch(@Param("keyword") String keyword);
    
    @Query("SELECT DISTINCT f.category FROM FAQ f WHERE f.active = true ORDER BY f.category")
    List<String> findAllActiveCategories();
    
    @Query("SELECT f FROM FAQ f WHERE f.active = true AND " +
           "f.category = :category AND " +
           "(LOWER(f.question) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(f.answer) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "EXISTS (SELECT k FROM f.keywords k WHERE LOWER(k) LIKE LOWER(CONCAT('%', :keyword, '%')))) " +
           "ORDER BY f.priority DESC, f.createdAt ASC")
    List<FAQ> findByCategoryAndKeyword(@Param("category") String category, @Param("keyword") String keyword);
}
