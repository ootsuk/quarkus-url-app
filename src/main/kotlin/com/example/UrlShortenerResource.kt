package com.example

import java.net.URI
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType
import jakarta.ws.rs.core.Response
import jakarta.transaction.Transactional 
import java.util.*

@Path("/api")
class UrlShortenerResource {
    @POST
    @Path("/shorten")
    @Transactional
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    fun shortenUrl(request: ShortenRequest): Response {
        // カスタムコードのバリデーション
        val shortCode = if (request.customCode.isNullOrBlank()) {
            generateShortCode()
        } else {
            val customCode = request.customCode.trim()
            
            // カスタムコードのバリデーション
            if (!customCode.matches(Regex("^[a-zA-Z0-9_-]{3,20}$"))) {
                return Response.status(Response.Status.BAD_REQUEST)
                    .entity(mapOf("error" to "カスタムコードは3-20文字の英数字、ハイフン、アンダースコアのみ使用可能です"))
                    .build()
            }
            
            // 重複チェック
            val existing = UrlEntity.find("shortCode", customCode).firstResult()
            if (existing != null) {
                return Response.status(Response.Status.CONFLICT)
                    .entity(mapOf("error" to "このカスタムコードは既に使用されています"))
                    .build()
            }
            
            customCode
        }

        val urlEntity = UrlEntity().apply {
            originalUrl = request.url
            this.shortCode = shortCode
        }

        urlEntity.persist()

        val response = ShortenResponse(
            originalUrl = request.url,
            shortUrl = "http://localhost:8080/s/$shortCode",
            shortCode = shortCode
        )

        return Response.ok(response).build()
    }

    private fun generateShortCode(): String {
        val chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
        return (1..6)
            .map { chars[Random().nextInt(chars.length)] }
            .joinToString("")
    }
}

@Path("/s")
class RedirectResource {
    @GET
    @Path("/{shortCode}")
    fun redirect(@PathParam("shortCode") shortCode: String): Response {
        val urlEntity = UrlEntity.find("shortCode", shortCode).firstResult()
    
        return if (urlEntity != null) {
            Response.status(Response.Status.MOVED_PERMANENTLY)
                .location(URI.create(urlEntity.originalUrl))
                .build()
        } else {
            Response.status(Response.Status.NOT_FOUND)
                .entity("Short URL not found")
                .build()
        }
    }
}

data class ShortenRequest(
    val url: String,
    val customCode: String? = null  // カスタム短縮コード（オプション）
)

data class ShortenResponse(
    val originalUrl: String,
    val shortUrl: String,
    val shortCode: String
)
