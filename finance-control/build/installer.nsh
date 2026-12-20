; Personalizações do instalador NSIS do Finance Control.
;
; Os dados do usuário (banco de dados, backups automáticos e configurações) ficam em
; "%APPDATA%\Finance Control" e são PRESERVADOS por padrão:
;  - em atualizações (o desinstalador é executado com --updated): nunca são tocados;
;  - na desinstalação: só são apagados se o usuário confirmar DUAS vezes. A resposta padrão
;    (inclusive em modo silencioso, /S) é NÃO apagar.
; Backups salvos em uma pasta escolhida pelo usuário (fora de %APPDATA%) nunca são apagados.

!macro customUnInstall
  ${ifNot} ${isUpdated}
    IfFileExists "$APPDATA\Finance Control\*.*" 0 fc_keep_data
      MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "O Finance Control foi removido.$\r$\n$\r$\nDeseja também APAGAR os seus dados financeiros (lançamentos, cartões, metas e backups automáticos) deste computador?$\r$\n$\r$\nEscolha Não para mantê-los: eles voltam a aparecer se você instalar o programa novamente." /SD IDNO IDNO fc_keep_data
      MessageBox MB_YESNO|MB_ICONEXCLAMATION|MB_DEFBUTTON2 "Tem certeza? Esta ação NÃO pode ser desfeita.$\r$\n$\r$\nA pasta abaixo será apagada permanentemente:$\r$\n$APPDATA\Finance Control" /SD IDNO IDNO fc_keep_data
        RMDir /r "$APPDATA\Finance Control"
    fc_keep_data:
  ${endIf}
!macroend
