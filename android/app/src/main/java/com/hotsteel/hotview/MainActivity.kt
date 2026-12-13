package com.hotsteel.hotview

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.viewModels
import androidx.core.content.IntentCompat
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen

class MainActivity : ComponentActivity() {
    private val gallery: GalleryViewModel by viewModels()

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        openExternalMedia(intent)
    }

    private fun openExternalMedia(intent: Intent?) {
        if (intent == null) return
        val incoming: List<Uri> = when (intent.action) {
            Intent.ACTION_VIEW -> listOfNotNull(intent.data)
            Intent.ACTION_SEND -> listOfNotNull(
                IntentCompat.getParcelableExtra(intent, Intent.EXTRA_STREAM, Uri::class.java),
            )
            Intent.ACTION_SEND_MULTIPLE -> IntentCompat.getParcelableArrayListExtra(
                intent, Intent.EXTRA_STREAM, Uri::class.java,
            ).orEmpty()
            else -> emptyList()
        }
        val uris = incoming.asSequence().filter { it.scheme == "content" }.distinct().take(100).toList()
        gallery.addPicked(uris, open = true, mimeHint = intent.type)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        // Android 15+ enforces edge-to-edge; we opt in explicitly and draw the
        // Material 3 Expressive surfaces right up to the system bars.
        enableEdgeToEdge()
        if (savedInstanceState == null) openExternalMedia(intent)
        setContent {
            HotviewApp(gallery)
        }
    }
}
