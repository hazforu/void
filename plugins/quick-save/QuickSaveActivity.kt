package com.voidapp.journal

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.text.TextUtils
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

  override fun onCreate(state: Bundle?) {
    super.onCreate(null)
    text = (intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)
      ?: intent.getCharSequenceExtra(Intent.EXTRA_TEXT))?.toString()?.trim().orEmpty()
    if (text.isEmpty() || !save("note")) return done("Couldn't save to Void")
    showCard()
    handler.postDelayed({ finish() }, 3000)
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

  private fun showCard() {
    val card = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      background = pill("#1B1511", 22, "#24EAD9C4")
      setPadding(dp(20), dp(18), dp(20), dp(18))
      isClickable = true
    }
    card.addView(
      label("Saved to Quick Notes", 17.5f, "#FAF5EE").apply {
        typeface = Typeface.create(Typeface.SERIF, Typeface.BOLD)
      }
    )
    card.addView(
      label(text.replace('\n', ' '), 13f, "#A89E96").apply {
        maxLines = 1
        ellipsize = TextUtils.TruncateAt.END
        setPadding(0, dp(4), 0, dp(14))
      }
    )
    card.addView(
      label("Move to", 11.5f, "#8C8279").apply {
        setPadding(0, 0, 0, dp(8))
      }
    )
    val row = LinearLayout(this)
    listOf("todo" to "To-do", "journal" to "Journal", "dream" to "Dream").forEach { (type, name) ->
      val chip = label(name, 13.5f, "#D4A373").apply {
        gravity = Gravity.CENTER
        background = pill("#28201A", 14, "#2ED4A373")
        minHeight = dp(46)
        setOnClickListener {
          done(if (save(type)) "Moved to $name" else "Kept in Quick Notes")
        }
      }
      row.addView(
        chip,
        LinearLayout.LayoutParams(0, -2, 1f).apply { setMargins(dp(3), 0, dp(3), 0) }
      )
    }
    card.addView(row)

    val params = FrameLayout.LayoutParams(-1, -2, Gravity.BOTTOM).apply {
      setMargins(dp(14), 0, dp(14), dp(48))
    }
    val root = FrameLayout(this).apply {
      setOnClickListener { finish() }
      setOnApplyWindowInsetsListener { _, insets ->
        val navBottom = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
          insets.getInsets(WindowInsets.Type.navigationBars()).bottom
        } else {
          @Suppress("DEPRECATION")
          insets.systemWindowInsetBottom
        }
        val bottomMargin = if (navBottom > 0) navBottom + dp(16) else dp(48)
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
    card.translationY = dp(24).toFloat()
    card.animate().alpha(1f).translationY(0f).setDuration(160).start()
  }

  override fun onDestroy() {
    handler.removeCallbacksAndMessages(null)
    super.onDestroy()
  }
}
