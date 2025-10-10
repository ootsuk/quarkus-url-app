package com.example

import io.quarkus.hibernate.orm.panache.kotlin.PanacheCompanion
import io.quarkus.hibernate.orm.panache.kotlin.PanacheEntity
import jakarta.persistence.Entity
import java.time.LocalDateTime

@Entity
class UrlEntity : PanacheEntity() {
    companion object : PanacheCompanion<UrlEntity>
    
    var originalUrl: String = ""
    var shortCode: String = ""
    var createdAt: LocalDateTime = LocalDateTime.now()
}

