package br.sintonia.atc.data

/** CSV do OurAirports tem campos entre aspas com vírgula dentro, então split(",") não serve. */
object Csv {

    fun splitLine(line: String): List<String> {
        val out = ArrayList<String>()
        val sb = StringBuilder()
        var inQuotes = false
        var i = 0
        while (i < line.length) {
            val c = line[i]
            when {
                c == '"' && inQuotes && i + 1 < line.length && line[i + 1] == '"' -> { sb.append('"'); i++ }
                c == '"' -> inQuotes = !inQuotes
                c == ',' && !inQuotes -> { out.add(sb.toString()); sb.setLength(0) }
                else -> sb.append(c)
            }
            i++
        }
        out.add(sb.toString())
        return out
    }

    /** Lê o cabeçalho e devolve cada linha como mapa nome -> valor, para não depender da ordem das colunas. */
    inline fun <T> parse(text: String, crossinline row: (Map<String, String>) -> T?): List<T> {
        val lines = text.lineSequence().iterator()
        if (!lines.hasNext()) return emptyList()
        val header = splitLine(lines.next()).map { it.trim().lowercase() }
        val out = ArrayList<T>()
        while (lines.hasNext()) {
            val l = lines.next()
            if (l.isBlank()) continue
            val cells = splitLine(l)
            if (cells.size < header.size) continue
            val map = HashMap<String, String>(header.size)
            for (i in header.indices) map[header[i]] = cells[i]
            row(map)?.let { out.add(it) }
        }
        return out
    }
}
