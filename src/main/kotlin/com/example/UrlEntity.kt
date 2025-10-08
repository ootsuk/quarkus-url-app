package com.example

import io.quarkus.hibernate.orm.panache.kotlin.PanacheEntity
import jakarta.persistence.Entity
import java.time.LocalDateTime

@Entity
class UrlEntity : PanacheEntity() {
    var originalUrl: String = ""
    var shortCode: String = ""
    var createdAt: LocalDateTime = LocalDateTime.now()
}

