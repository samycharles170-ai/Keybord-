package com.example.keybord

import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.inputmethodservice.InputMethodService
import android.view.KeyEvent
import android.view.View
import android.view.inputmethod.EditorInfo
import android.widget.Button
import android.widget.LinearLayout

class KeybordInputMethodService : InputMethodService() {

    private var isShiftOn = true
    private var isSymbolsLayer = false
    private lateinit var rootContainer: LinearLayout

    private val azertyRows = listOf(
        listOf("A", "Z", "E", "R", "T", "Y", "U", "I", "O", "P"),
        listOf("Q", "S", "D", "F", "G", "H", "J", "K", "L", "M"),
        listOf("W", "X", "C", "V", "B", "N", "'")
    )

    private val symbolRows = listOf(
        listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "0"),
        listOf("@", "#", "€", "_", "&", "-", "+", "(", ")", "/"),
        listOf("*", "\"", "'", ":", ";", "!", "?")
    )

    private val frenchAccents = listOf("é", "è", "ê", "à", "â", "ç", "ù", "î", "ô", "œ")

    override fun onCreateInputView(): View {
        rootContainer = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor("#E5E6E8"))
            setPadding(8, 12, 8, 16)
        }
        renderKeyboard()
        return rootContainer
    }

    override fun onStartInputView(info: EditorInfo?, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        isShiftOn = true
        isSymbolsLayer = false
        if (::rootContainer.isInitialized) renderKeyboard()
    }

    private fun renderKeyboard() {
        rootContainer.removeAllViews()
        val rows = if (isSymbolsLayer) symbolRows else azertyRows

        if (!isSymbolsLayer) {
            rootContainer.addView(buildAccentRow())
        }

        rootContainer.addView(buildCharRow(rows[0]))
        rootContainer.addView(buildCharRow(rows[1]))

        val row3 = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = rowParams()
        }
        row3.addView(createFuncKey(if (isSymbolsLayer) "1/2" else if (isShiftOn) "⇧" else "↑", 1.4f) {
            if (!isSymbolsLayer) {
                isShiftOn = !isShiftOn
                renderKeyboard()
            }
        })
        rows[2].forEach { ch -> row3.addView(createCharKey(ch)) }
        row3.addView(createFuncKey("⌫", 1.4f) {
            val ic = currentInputConnection ?: return@createFuncKey
            val selected = ic.getSelectedText(0)
            if (selected.isNullOrEmpty()) {
                ic.deleteSurroundingText(1, 0)
            } else {
                ic.commitText("", 1)
            }
        })
        rootContainer.addView(row3)

        val row4 = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = rowParams()
        }
        row4.addView(createFuncKey(if (isSymbolsLayer) "ABC" else "Sym", 1.3f) {
            isSymbolsLayer = !isSymbolsLayer
            renderKeyboard()
        })
        row4.addView(createFuncKey(",", 0.9f) { commit(",") })
        row4.addView(createCharKey(" ", weight = 4.6f, labelOverride = "Français (FR)"))
        row4.addView(createFuncKey(".", 0.9f) { commit(".") })
        row4.addView(createFuncKey("↵", 1.4f) {
            currentInputConnection?.sendKeyEvent(
                KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_ENTER)
            )
            currentInputConnection?.sendKeyEvent(
                KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_ENTER)
            )
        })
        rootContainer.addView(row4)
    }

    private fun buildAccentRow(): LinearLayout {
        val row = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                96
            ).apply { bottomMargin = 10 }
        }
        frenchAccents.forEach { acc ->
            val label = if (isShiftOn) acc.uppercase() else acc
            val btn = Button(this).apply {
                text = label
                isAllCaps = false
                textSize = 15f
                setPadding(0, 0, 0, 0)
                setTextColor(Color.parseColor("#2D2D2F"))
                background = keyDrawable("#F2F3F5")
                layoutParams = keyParams(1f)
                setOnClickListener { commit(label) }
            }
            row.addView(btn)
        }
        return row
    }

    private fun buildCharRow(chars: List<String>): LinearLayout {
        val row = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = rowParams()
        }
        chars.forEach { ch -> row.addView(createCharKey(ch)) }
        return row
    }

    private fun createCharKey(
        rawChar: String,
        weight: Float = 1f,
        labelOverride: String? = null
    ): Button {
        val out = when {
            labelOverride != null -> rawChar
            isSymbolsLayer -> rawChar
            isShiftOn -> rawChar.uppercase()
            else -> rawChar.lowercase()
        }
        return Button(this).apply {
            text = labelOverride ?: out
            isAllCaps = false
            textSize = if (labelOverride != null) 13f else 19f
            typeface = Typeface.DEFAULT_BOLD
            setPadding(0, 0, 0, 0)
            setTextColor(Color.parseColor(if (labelOverride != null) "#77797E" else "#2D2D2F"))
            background = keyDrawable("#FFFFFF")
            layoutParams = keyParams(weight)
            setOnClickListener { commit(out) }
        }
    }

    private fun createFuncKey(label: String, weight: Float, onTap: () -> Unit): Button {
        return Button(this).apply {
            text = label
            isAllCaps = false
            textSize = 15f
            typeface = Typeface.DEFAULT_BOLD
            setPadding(0, 0, 0, 0)
            setTextColor(Color.parseColor("#2D2D2F"))
            background = keyDrawable("#EBECEE")
            layoutParams = keyParams(weight)
            setOnClickListener { onTap() }
        }
    }

    private fun commit(textToInsert: String) {
        currentInputConnection?.commitText(textToInsert, 1)
        if (!isSymbolsLayer && isShiftOn && textToInsert.any { it.isLetter() }) {
            isShiftOn = false
            renderKeyboard()
        }
    }

    private fun rowParams() = LinearLayout.LayoutParams(
        LinearLayout.LayoutParams.MATCH_PARENT,
        132
    ).apply { bottomMargin = 10 }

    private fun keyParams(weight: Float) = LinearLayout.LayoutParams(
        0,
        LinearLayout.LayoutParams.MATCH_PARENT,
        weight
    ).apply {
        setMargins(5, 0, 5, 0)
    }

    private fun keyDrawable(hex: String) = GradientDrawable().apply {
        setColor(Color.parseColor(hex))
        cornerRadius = 18f
    }
}
