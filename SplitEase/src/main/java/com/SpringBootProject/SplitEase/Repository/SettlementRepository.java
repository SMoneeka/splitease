package com.SpringBootProject.SplitEase.Repository;

import com.SpringBootProject.SplitEase.Entities.Settlement;
import com.SpringBootProject.SplitEase.Entities.Group;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SettlementRepository extends JpaRepository<Settlement, Long> {
    List<Settlement> findByGroup(Group group);
    void deleteByGroup(Group group);
    List<Settlement> findByGroupAndPaidFalse(Group group);
}
