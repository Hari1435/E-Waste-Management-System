package com.example.E_Waste.Management.repository;

import com.example.E_Waste.Management.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    
    List<ChatMessage> findBySessionIdOrderByCreatedAtAsc(String sessionId);
    
    List<ChatMessage> findBySessionIdAndCreatedAtAfterOrderByCreatedAtAsc(String sessionId, LocalDateTime after);
    
    List<ChatMessage> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    @Query("SELECT cm FROM ChatMessage cm WHERE cm.sessionId = :sessionId ORDER BY cm.createdAt DESC")
    List<ChatMessage> findRecentMessagesBySession(@Param("sessionId") String sessionId);
    
    @Query("SELECT cm FROM ChatMessage cm WHERE cm.sessionId = :sessionId AND cm.createdAt >= :since ORDER BY cm.createdAt ASC")
    List<ChatMessage> findMessagesSince(@Param("sessionId") String sessionId, @Param("since") LocalDateTime since);
    
    void deleteBySessionId(String sessionId);
    
    long countBySessionId(String sessionId);
}
