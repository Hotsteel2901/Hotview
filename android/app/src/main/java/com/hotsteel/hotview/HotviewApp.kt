package com.hotsteel.hotview

import androidx.compose.ui.res.painterResource
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.annotation.DrawableRes
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import dev.chrisbanes.haze.hazeSource
import dev.chrisbanes.haze.rememberHazeState
import com.hotsteel.hotview.ui.AboutScreen
import com.hotsteel.hotview.ui.AlbumScreen
import com.hotsteel.hotview.ui.AlbumsTab
import com.hotsteel.hotview.ui.LiquidGlassBottomBar
import com.hotsteel.hotview.ui.PhotosTab
import com.hotsteel.hotview.ui.PickedTab
import com.hotsteel.hotview.ui.SettingsScreen
import com.hotsteel.hotview.ui.ViewerScreen
import com.hotsteel.hotview.ui.rememberSettingsStore
import com.hotsteel.hotview.ui.theme.HotviewTheme
import com.hotsteel.hotview.ui.theme.rememberThemeController
import com.hotsteel.hotview.ui.theme.next
import androidx.annotation.StringRes

/** Root destinations shown in the floating glass bar. */
enum class RootTab(@StringRes val labelRes: Int, @DrawableRes val iconRes: Int) {
    Albums(R.string.tabs_albums, R.drawable.ic_field_photo_library),
    Photos(R.string.tabs_photos, R.drawable.ic_field_image),
    Picked(R.string.tabs_picked, R.drawable.ic_field_bookmark),
}

@Composable
fun HotviewApp(viewModel: GalleryViewModel = viewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val context = LocalContext.current
    val themeController = rememberThemeController()
    val settings = rememberSettingsStore()
    var themeMode by remember { mutableStateOf(themeController.load()) }
    var tab by rememberSaveable {
        mutableStateOf(RootTab.entries.getOrElse(settings.startTab) { RootTab.Albums })
    }

    val permissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions(),
    ) {
        viewModel.updateAccess(currentAccess(context))
    }

    // The official, privacy-preserving photo picker.
    val picker = rememberLauncherForActivityResult(
        ActivityResultContracts.PickMultipleVisualMedia(100),
    ) { uris ->
        viewModel.addPicked(uris)
    }
    val launchPicker: () -> Unit = {
        picker.launch(
            PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageAndVideo),
        )
    }

    LifecycleResumeEffect(context) {
        viewModel.updateAccess(currentAccess(context))
        onPauseOrDispose {}
    }

    HotviewTheme(mode = themeMode) {
        BackHandler(enabled = state.screen !is Screen.Albums) {
            when (state.screen) {
                is Screen.Viewer -> viewModel.closeViewer()
                else -> viewModel.showAlbums()
            }
        }

        val hazeState = rememberHazeState()

        Box(
            Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background),
        ) {
            when (val screen = state.screen) {
                is Screen.Viewer -> ViewerScreen(
                    items = state.viewerItems,
                    initialIndex = state.viewerIndex,
                    onClose = { viewModel.closeViewer() },
                )

                is Screen.AlbumDetail -> {
                    val album = state.albums.firstOrNull { it.id == screen.albumId }
                    AlbumScreen(
                        title = screen.title,
                        items = album?.items.orEmpty(),
                        columns = settings.gridColumns,
                        onBack = { viewModel.showAlbums() },
                        onOpen = { index ->
                            viewModel.openViewer(album?.items.orEmpty(), index)
                        },
                    )
                }

                is Screen.About -> AboutScreen(onBack = { viewModel.showAlbums() })

                is Screen.Settings -> SettingsScreen(onBack = { viewModel.showAlbums() })

                is Screen.Albums -> BoxWithConstraints(Modifier.fillMaxSize()) {
                    val expanded = maxWidth >= 720.dp
                    Row(Modifier.fillMaxSize()) {
                        if (expanded) {
                            NavigationRail(Modifier.fillMaxHeight().safeDrawingPadding()) {
                                RootTab.entries.forEach { destination ->
                                    NavigationRailItem(
                                        selected = tab == destination,
                                        onClick = { tab = destination },
                                        icon = { Icon(painterResource(destination.iconRes), contentDescription = null) },
                                        label = { Text(stringResource(destination.labelRes)) },
                                    )
                                }
                            }
                        }
                        Box(Modifier.weight(1f).fillMaxHeight()) {
                            Box(
                                Modifier
                                    .fillMaxSize()
                                    .hazeSource(hazeState),
                            ) {
                                AnimatedContent(
                                    targetState = tab,
                                    transitionSpec = {
                                        (
                                            fadeIn(tween(durationMillis = 240)) +
                                                scaleIn(initialScale = 0.97f)
                                            ) togetherWith fadeOut(tween(durationMillis = 160))
                                    },
                                    label = "rootTab",
                                ) { target ->
                                    when (target) {
                                        RootTab.Albums -> AlbumsTab(
                                            state = state,
                                            themeMode = themeMode,
                                            onCycleTheme = {
                                                themeMode = themeMode.next()
                                                themeController.save(themeMode)
                                            },
                                            onOpenAlbum = { album -> viewModel.openAlbum(album.id) },
                                            onOpenAll = { viewModel.openAll() },
                                            onPickPhotos = launchPicker,
                                            onOpenAbout = { viewModel.showAbout() },
                                            onOpenSettings = { viewModel.showSettings() },
                                            onGrantAccess = {
                                                permissionLauncher.launch(requiredMediaPermissions())
                                            },
                                        )

                                        RootTab.Photos -> PhotosTab(
                                            items = state.items,
                                            columns = settings.gridColumns,
                                            onOpen = { index -> viewModel.openViewer(state.items, index) },
                                        )

                                        RootTab.Picked -> PickedTab(
                                            items = state.pickedItems,
                                            columns = settings.gridColumns,
                                            onPick = launchPicker,
                                            onOpen = { index ->
                                                viewModel.openViewer(state.pickedItems, index)
                                            },
                                        )
                                    }
                                }
                            }

                            if (!expanded) LiquidGlassBottomBar(
                                selected = tab,
                                onSelected = { tab = it },
                                hazeState = hazeState,
                                modifier = Modifier.align(Alignment.BottomCenter),
                            )
                        }
                    }
                }
            }
        }
    }
}
