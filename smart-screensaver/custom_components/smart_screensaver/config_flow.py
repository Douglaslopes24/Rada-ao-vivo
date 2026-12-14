"""Fluxo de configuração (instância única) e opções do painel."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.core import callback
import voluptuous as vol

from .const import (
    CONF_SHOW_IN_SIDEBAR,
    CONF_SIDEBAR_TITLE,
    DEFAULT_SIDEBAR_TITLE,
    DOMAIN,
    NAME,
)


def _options_schema(options: dict[str, Any]) -> vol.Schema:
    return vol.Schema(
        {
            vol.Optional(
                CONF_SIDEBAR_TITLE,
                default=options.get(CONF_SIDEBAR_TITLE, DEFAULT_SIDEBAR_TITLE),
            ): vol.All(str, vol.Length(min=1, max=40)),
            vol.Optional(
                CONF_SHOW_IN_SIDEBAR,
                default=options.get(CONF_SHOW_IN_SIDEBAR, True),
            ): bool,
        }
    )


class SmartScreensaverConfigFlow(ConfigFlow, domain=DOMAIN):
    """Instala a integração com um clique."""

    VERSION = 1
    MINOR_VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Confirmação e opções do painel."""
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        if user_input is not None:
            return self.async_create_entry(title=NAME, data={}, options=user_input)
        return self.async_show_form(step_id="user", data_schema=_options_schema({}))

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        """Opções editáveis depois da instalação."""
        return SmartScreensaverOptionsFlow()


class SmartScreensaverOptionsFlow(OptionsFlow):
    """Título e visibilidade do editor na barra lateral."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Formulário de opções."""
        if user_input is not None:
            return self.async_create_entry(data=user_input)
        return self.async_show_form(
            step_id="init", data_schema=_options_schema(dict(self.config_entry.options))
        )
