package br.sintonia.atc.data

import android.content.Context
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import java.util.UUID

/**
 * Preferências locais: streams cadastrados pelo usuário, aeroportos favoritos
 * e buscas recentes. Fica só no aparelho.
 */
class StreamStore(context: Context) {

    private val prefs = context.getSharedPreferences("sintonia", Context.MODE_PRIVATE)

    fun streams(): List<CustomStream> = runCatching {
        val arr = Net.json.parseToJsonElement(prefs.getString("streams", "[]")!!) as JsonArray
        arr.mapNotNull { el ->
            val o = el as? JsonObject ?: return@mapNotNull null
            CustomStream(
                id = o.str("id") ?: return@mapNotNull null,
                name = o.str("name").orEmpty(),
                url = o.str("url") ?: return@mapNotNull null,
                airportIdent = o.str("apt").orEmpty()
            )
        }
    }.getOrDefault(emptyList())

    fun addStream(name: String, url: String, airportIdent: String): List<CustomStream> {
        val list = streams() + CustomStream(UUID.randomUUID().toString(), name, url, airportIdent)
        saveStreams(list)
        return list
    }

    fun removeStream(id: String): List<CustomStream> {
        val list = streams().filterNot { it.id == id }
        saveStreams(list)
        return list
    }

    private fun saveStreams(list: List<CustomStream>) {
        val arr = JsonArray(list.map {
            JsonObject(
                mapOf(
                    "id" to JsonPrimitive(it.id),
                    "name" to JsonPrimitive(it.name),
                    "url" to JsonPrimitive(it.url),
                    "apt" to JsonPrimitive(it.airportIdent)
                )
            )
        })
        prefs.edit().putString("streams", arr.toString()).apply()
    }

    fun favorites(): Set<String> = prefs.getStringSet("favorites", emptySet()).orEmpty()

    fun toggleFavorite(ident: String): Set<String> {
        val s = favorites().toMutableSet()
        if (!s.add(ident)) s.remove(ident)
        prefs.edit().putStringSet("favorites", s).apply()
        return s
    }

    fun recentSearches(): List<String> =
        prefs.getString("recent", "").orEmpty().split('\n').filter { it.isNotBlank() }

    fun pushRecent(q: String): List<String> {
        val list = (listOf(q.trim()) + recentSearches().filterNot { it.equals(q.trim(), true) }).take(8)
        prefs.edit().putString("recent", list.joinToString("\n")).apply()
        return list
    }

    fun clearRecent() = prefs.edit().remove("recent").apply()

    var baseMap: String
        get() = prefs.getString("basemap", "DARK")!!
        set(v) = prefs.edit().putString("basemap", v).apply()

    var lastCamera: Triple<Double, Double, Double>?
        get() {
            val s = prefs.getString("camera", null) ?: return null
            val p = s.split(',').mapNotNull { it.toDoubleOrNull() }
            return if (p.size == 3) Triple(p[0], p[1], p[2]) else null
        }
        set(v) {
            if (v != null) prefs.edit().putString("camera", "${v.first},${v.second},${v.third}").apply()
        }
}
