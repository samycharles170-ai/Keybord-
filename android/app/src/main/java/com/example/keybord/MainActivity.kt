package com.example.keybord

import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.provider.Settings
import android.view.inputmethod.InputMethodManager
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {

    private lateinit var btnEnable: Button
    private lateinit var btnSelect: Button
    private lateinit var statusText: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(48, 80, 48, 48)
            setBackgroundColor(Color.WHITE)
        }

        val title = TextView(this).apply {
            text = "Configuration Keybord"
            textSize = 26f
            setTextColor(Color.parseColor("#111111"))
            setPadding(0, 0, 0, 12)
        }

        statusText = TextView(this).apply {
            textSize = 14f
            setTextColor(Color.parseColor("#555555"))
            setPadding(0, 0, 0, 40)
        }

        btnEnable = Button(this).apply {
            text = "1. Activer le clavier"
            isAllCaps = false
            textSize = 16f
            setTextColor(Color.WHITE)
            background = roundedBg("#111111")
            setOnClickListener {
                startActivity(Intent(Settings.ACTION_INPUT_METHOD_SETTINGS))
            }
        }

        btnSelect = Button(this).apply {
            text = "2. Sélectionner le clavier"
            isAllCaps = false
            textSize = 16f
            setTextColor(Color.parseColor("#111111"))
            background = roundedBg("#D4FF00")
            setOnClickListener {
                val imm = getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager
                imm.showInputMethodPicker()
            }
        }

        val testInput = EditText(this).apply {
            hint = "Zone de test : touchez ici pour ouvrir Keybord..."
            setPadding(32, 32, 32, 32)
            background = roundedBg("#F4F4F5")
        }

        val btnParams = LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            150
        ).apply { bottomMargin = 28 }

        root.addView(title)
        root.addView(statusText)
        root.addView(btnEnable, btnParams)
        root.addView(btnSelect, btnParams)
        root.addView(
            testInput,
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = 24 }
        )

        setContentView(root)
        refreshKeyboardState()
    }

    override fun onResume() {
        super.onResume()
        refreshKeyboardState()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) refreshKeyboardState()
    }

    private fun refreshKeyboardState() {
        val imm = getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager
        val isEnabled = imm.enabledInputMethodList.any { it.packageName == packageName }
        val defaultIme = Settings.Secure.getString(
            contentResolver,
            Settings.Secure.DEFAULT_INPUT_METHOD
        )
        val isSelected = defaultIme?.startsWith("$packageName/") == true

        statusText.text = when {
            isSelected -> "Statut : Keybord (Français FR) est activé et sélectionné."
            isEnabled -> "Statut : Keybord est activé. Appuyez sur Sélectionner le clavier."
            else -> "Statut : Activez d'abord Keybord dans les paramètres système."
        }

        btnEnable.text = if (isEnabled) "1. Clavier activé ✓" else "1. Activer le clavier"
        btnSelect.isEnabled = isEnabled
        btnSelect.alpha = if (isEnabled) 1f else 0.45f
        btnSelect.text = if (isSelected) "2. Keybord sélectionné ✓" else "2. Sélectionner le clavier"
    }

    private fun roundedBg(hex: String) = GradientDrawable().apply {
        setColor(Color.parseColor(hex))
        cornerRadius = 32f
    }
}
