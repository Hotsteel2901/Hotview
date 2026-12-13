package com.hotsteel.hotview.ui

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Build
import android.util.LruCache
import android.util.Size
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import com.hotsteel.hotview.media.MediaItem
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.CancellationException
import kotlin.math.max

/**
 * Platform thumbnail loading (the official `ContentResolver.loadThumbnail`
 * fast path on Android 10+, with a decoder fallback on older releases).
 */
object ThumbnailLoader {
    private val cacheBytes = (Runtime.getRuntime().maxMemory() / 8)
        .coerceIn(8L * 1024 * 1024, 48L * 1024 * 1024).toInt()
    private val decodeDispatcher = Dispatchers.IO.limitedParallelism(4)
    private val slots = Array(16) { kotlinx.coroutines.sync.Mutex() }

    private val cache = object : LruCache<String, ImageBitmap>(cacheBytes) {
        override fun sizeOf(key: String, value: ImageBitmap): Int =
            value.width * value.height * 4
    }

    fun peek(uri: Uri): ImageBitmap? = cache.get(uri.toString())

    suspend fun load(context: Context, item: MediaItem, sizePx: Int = 512): ImageBitmap? =
        withContext(decodeDispatcher) {
            val key = item.uri.toString()
            val lock = slots[(key.hashCode() and Int.MAX_VALUE) % slots.size]
            lock.withLock {
                cache.get(key)?.let { return@withLock it }
                val bitmap = try {
                    loadBitmap(context, item, sizePx)
                } catch (cancelled: CancellationException) {
                    throw cancelled
                } catch (_: Exception) {
                    null
                } ?: return@withLock null
                bitmap.asImageBitmap().also { cache.put(key, it) }
            }
        }

    private fun loadBitmap(context: Context, item: MediaItem, sizePx: Int): Bitmap? {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            return context.contentResolver.loadThumbnail(item.uri, Size(sizePx, sizePx), null)
        }
        return if (item.isVideo) {
            videoFrame(context, item.uri, sizePx)
        } else {
            sampledBitmap(context, item.uri, sizePx)
        }
    }

    @Suppress("DEPRECATION")
    private fun videoFrame(context: Context, uri: Uri, sizePx: Int): Bitmap? {
        val retriever = MediaMetadataRetriever()
        return try {
            context.contentResolver.openFileDescriptor(uri, "r")?.use { descriptor ->
                retriever.setDataSource(descriptor.fileDescriptor)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                    retriever.getScaledFrameAtTime(0, MediaMetadataRetriever.OPTION_CLOSEST_SYNC, sizePx, sizePx)
                } else {
                    retriever.getFrameAtTime(0, MediaMetadataRetriever.OPTION_CLOSEST_SYNC)?.let { original ->
                        val scale = (sizePx.toDouble() / max(original.width, original.height)).coerceAtMost(1.0)
                        val resized = Bitmap.createScaledBitmap(
                            original, (original.width * scale).toInt().coerceAtLeast(1),
                            (original.height * scale).toInt().coerceAtLeast(1), true,
                        )
                        if (resized !== original) original.recycle()
                        resized
                    }
                }
            }
        } finally {
            runCatching { retriever.release() }
        }
    }

    private fun sampledBitmap(context: Context, uri: Uri, sizePx: Int): Bitmap? {
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        context.contentResolver.openInputStream(uri)?.use {
            BitmapFactory.decodeStream(it, null, bounds)
        }
        var sample = 1
        while (max(bounds.outWidth, bounds.outHeight) / sample > sizePx) {
            sample *= 2
        }
        val options = BitmapFactory.Options().apply { inSampleSize = sample }
        return context.contentResolver.openInputStream(uri)?.use {
            BitmapFactory.decodeStream(it, null, options)
        }
    }
}
