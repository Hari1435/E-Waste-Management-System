package com.example.E_Waste.Management.repository;

import com.example.E_Waste.Management.entity.ChatSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ChatSessionRepository extends JpaRepository<ChatSession, Long> {
    
    Optional<ChatSession> findBySessionId(String sessionId);
    
    List<ChatSession> findByUserIdOrderByLastActivityDesc(Long userId);
    
    List<ChatSession> findByUserEmailOrderByLastActivityDesc(String userEmail);
    
    @Query("SELECT cs FROM ChatSession cs WHERE cs.status = :status AND cs.lastActivity < :cutoffTime")
    List<ChatSession> findInactiveSessionsBefore(@Param("status") ChatSession.SessionStatus status, 
                                                 @Param("cutoffTime") LocalDateTime cutoffTime);
    
    @Query("SELECT cs FROM ChatSession cs WHERE cs.userId = :userId AND cs.status = 'ACTIVE'")
    Optional<ChatSession> findActiveSessionByUserId(@Param("userId") Long userId);
    
    void deleteBySessionId(String sessionId);
}
