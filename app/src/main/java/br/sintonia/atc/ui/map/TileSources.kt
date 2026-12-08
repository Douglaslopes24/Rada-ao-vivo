package br.sintonia.atc.ui.map

import br.sintonia.atc.BaseMap
import org.osmdroid.tileprovider.tilesource.OnlineTileSourceBase
import org.osmdroid.tileprovider.tilesource.TileSourcePolicy
import org.osmdroid.util.MapTileIndex

/**
 * Mapas base gratuitos e sem chave:
 *  - CARTO Dark Matter e Voyager (dados do OpenStreetMap)
 *  - Esri World Imagery (satélite)
 * Os créditos aparecem no canto do mapa, como os termos pedem.
 */
object TileSources {

    private val policy = TileSourcePolicy(
        2,
        TileSourcePolicy.FLAG_NO_BULK or TileSourcePolicy.FLAG_NO_PREVENTIVE or
            TileSourcePolicy.FLAG_USER_AGENT_MEANINGFUL or TileSourcePolicy.FLAG_USER_AGENT_NORMALIZED
    )

    private class Carto(name: String, private val style: String) : OnlineTileSourceBase(
        name, 1, 20, 256, ".png",
        arrayOf(
            "https://a.basemaps.cartocdn.com/",
            "https://b.basemaps.cartocdn.com/",
            "https://c.basemaps.cartocdn.com/",
            "https://d.basemaps.cartocdn.com/"
        ),
        "© OpenStreetMap · © CARTO",
        policy
    ) {
        override fun getTileURLString(index: Long): String =
            "$baseUrl$style/${MapTileIndex.getZoom(index)}/${MapTileIndex.getX(index)}/${MapTileIndex.getY(index)}.png"
    }

    private class Esri : OnlineTileSourceBase(
        "EsriWorldImagery", 1, 19, 256, ".jpg",
        arrayOf("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/"),
        "Imagens © Esri, Maxar, Earthstar Geographics",
        policy
    ) {
        override fun getTileURLString(index: Long): String =
            "$baseUrl${MapTileIndex.getZoom(index)}/${MapTileIndex.getY(index)}/${MapTileIndex.getX(index)}"
    }

    val dark: OnlineTileSourceBase = Carto("CartoDark", "dark_all")
    val light: OnlineTileSourceBase = Carto("CartoVoyager", "rastertiles/voyager")
    val satellite: OnlineTileSourceBase = Esri()

    fun of(b: BaseMap) = when (b) {
        BaseMap.DARK -> dark
        BaseMap.LIGHT -> light
        BaseMap.SATELLITE -> satellite
    }
}
