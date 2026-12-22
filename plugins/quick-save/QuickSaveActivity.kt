package com.voidapp.journal

import android.app.Activity
import android.content.ClipboardManager
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.WindowInsets
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import org.json.JSONObject
import java.io.File

class QuickSaveActivity : Activity() {
  private val handler = Handler(Looper.getMainLooper())
  private val id = "qs_${System.currentTimeMillis()}"
  private var text = ""
  private var handled = false
  private lateinit var card: LinearLayout

  override fun onCreate(state: Bundle?) {
    super.onCreate(null)
    if (intent.getBooleanExtra("from_clipboard", false)) return
    text = (intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)
      ?: intent.getCharSequenceExtra(Intent.EXTRA_TEXT))?.toString()?.trim().orEmpty()
    begin()
  }

  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    if (!hasFocus || handled || !intent.getBooleanExtra("from_clipboard", false)) return
    val cm = getSystemService(CLIPBOARD_SERVICE) as ClipboardManager
    text = cm.primaryClip
      ?.takeIf { it.itemCount > 0 }
      ?.getItemAt(0)
      ?.coerceToText(this)
      ?.toString()
      ?.trim()
      .orEmpty()
    begin()
  }

  private fun begin() {
    if (handled) return
    handled = true
    if (text.isEmpty()) return done("Nothing copied yet")
    if (!save("note")) return done("Couldn't save to Void")
    showCard()
  }

  private fun save(type: String) = try {
    val dir = File(filesDir, "quicksave").apply { mkdirs() }
    val tmp = File(dir, "$id.tmp")
    tmp.writeText(
      JSONObject()
        .put("id", id)
        .put("type", type)
        .put("text", text)
        .put("at", System.currentTimeMillis())
        .toString()
    )
    tmp.renameTo(File(dir, "$id.json"))
  } catch (_: Exception) {
    false
  }

  private fun done(message: String) {
    Toast.makeText(this, message, Toast.LENGTH_SHORT).show()
    finish()
  }

  private fun dismiss() {
    handler.removeCallbacksAndMessages(null)
    if (::card.isInitialized) {
      card.animate().alpha(0f).setDuration(150).withEndAction { finish() }.start()
    } else {
      finish()
    }
  }

  private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

  private fun pill(fill: String, radius: Int, stroke: String? = null) = GradientDrawable().apply {
    setColor(Color.parseColor(fill))
    cornerRadius = dp(radius).toFloat()
    if (stroke != null) setStroke(dp(1), Color.parseColor(stroke))
  }

  private fun label(value: String, size: Float, color: String) = TextView(this).apply {
    this.text = value
    textSize = size
    setTextColor(Color.parseColor(color))
  }

  private fun row(icon: String, value: String, color: String, onTap: (() -> Unit)? = null) =
    LinearLayout(this).apply {
      gravity = Gravity.CENTER_VERTICAL
      minimumHeight = dp(48)
      setPadding(dp(16), 0, dp(16), 0)
      if (icon.isNotEmpty()) {
        addView(
          label(icon, 16f, "#D4A373").apply { gravity = Gravity.CENTER },
          LinearLayout.LayoutParams(dp(24), -2).apply { rightMargin = dp(12) }
        )
      }
      addView(label(value, 14f, color), LinearLayout.LayoutParams(0, -2, 1f))
      onTap?.let { setOnClickListener { it() } }
    }

  private fun showCard() {
    card = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      background = pill("#24211E", 16, "#1FEAD9C4")
      elevation = dp(8).toFloat()
      isClickable = true
    }
    showSaved()

    val params = FrameLayout.LayoutParams(-1, -2, Gravity.BOTTOM).apply {
      setMargins(dp(16), 0, dp(16), dp(52))
    }
    val root = FrameLayout(this).apply {
      setOnClickListener { dismiss() }
      setOnApplyWindowInsetsListener { _, insets ->
        val navBottom = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
          insets.getInsets(WindowInsets.Type.navigationBars()).bottom
        } else {
          @Suppress("DEPRECATION")
          insets.systemWindowInsetBottom
        }
        val bottomMargin = if (navBottom > 0) navBottom + dp(16) else dp(52)
        if (params.bottomMargin != bottomMargin) {
          params.bottomMargin = bottomMargin
          card.layoutParams = params
        }
        insets
      }
    }
    root.addView(card, params)
    setContentView(root)
    card.alpha = 0f
    card.translationY = dp(16).toFloat()
    card.animate().alpha(1f).translationY(0f).setDuration(160).start()
    handler.postDelayed({ dismiss() }, 3000)
  }

  private fun showSaved() {
    card.removeAllViews()
    val line = row("\u2713", "Saved to Quick Notes", "#F2F2F2")
    line.addView(
      label("Move", 14f, "#D4A373").apply {
        typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
        setPadding(dp(12), dp(12), 0, dp(12))
        setOnClickListener {
          handler.removeCallbacksAndMessages(null)
          showOptions()
        }
      }
    )
    card.addView(line)
  }

  private fun showOptions() {
    card.removeAllViews()
    card.addView(
      label("Move to", 12f, "#A89E96").apply {
        setPadding(dp(16), dp(12), dp(16), dp(4))
      }
    )
    listOf("todo" to "To-do", "journal" to "Journal", "dream" to "Dream").forEach { (type, name) ->
      card.addView(
        row("", name, "#F2F2F2") {
          done(if (save(type)) "Moved to $name" else "Kept in Quick Notes")
        }
      )
    }
  }

  override fun onDestroy() {
    handler.removeCallbacksAndMessages(null)
    super.onDestroy()
  }
}
