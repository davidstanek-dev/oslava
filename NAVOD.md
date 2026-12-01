# Zapojení Google tabulky (asi 5 minut, jen jednou)

1. Otevři **https://sheets.new**. Vytvoří se nová prázdná tabulka. Pojmenuj ji třeba *Oslava – odpovědi*.
2. V menu tabulky klikni **Rozšíření → Apps Script**. Otevře se editor skriptu.
3. V editoru smaž všechno, co tam je, a vlož celý obsah souboru
   [`apps-script/Code.gs`](https://raw.githubusercontent.com/davidstanek-dev/oslava/main/apps-script/Code.gs).
   Pak ulož (Ctrl+S).
4. Vpravo nahoře klikni **Nasadit → Nové nasazení**. U „Vyberte typ“ klikni na ozubené
   kolečko ⚙ a zvol **Webová aplikace**.
5. Nastav:
   - **Spustit jako:** Já (tvůj e-mail)
   - **Kdo má přístup:** Kdokoli
   
   a klikni **Nasadit**.
6. Google si řekne o oprávnění: **Autorizovat přístup** → vyber svůj účet.
   Objeví se varování *„Google tuto aplikaci neověřil“*. To je v pořádku, je to tvůj vlastní
   skript a má přístup jen k téhle jedné tabulce. Klikni **Upřesnit → Přejít na … (nebezpečné)**
   a pak **Povolit**.
7. Zkopíruj **URL webové aplikace** (končí na `/exec`) a pošli ji Claudovi.
   Ten ji vloží do webu a vyzkouší testovací odpověď.

Odpovědi pak budou chodit do listu **Odpovědi** v téhle tabulce. Vidíš je jen ty.

## Kdyby se později měnil skript

Po úpravě kódu v Apps Script je potřeba **Nasadit → Spravovat nasazení → ✏ upravit →
Verze: Nová verze → Nasadit**. Adresa `/exec` zůstane stejná.
