"""Shared text for R3 search descriptions and the three About pages."""
import html
import re

COPY = {
 'ru': (
    'Как работает EVECTUM Hub',
    'Опишите задачу, подберите стек программ и скопируйте промпт для своего агента. Сохраните инструкцию на нужном шаге или скачайте TXT.',
    'От задачи до инструкции', [
        'Напишите, что хотите получить. Например, «Переделать сайт для iPhone». Нажмите «Подобрать стек». Для поиска одной программы введите её название или номер EH.',
        'Посмотрите, для чего нужна каждая программа. Проверьте промпт и скопируйте его в чат со своим агентом. Если копирование недоступно, скопируйте выделенный текст вручную.',
        'Откройте инструкцию, выберите шаг и сохраните её. Вернитесь к стеку или продолжите с этого шага в сохранённых инструкциях.'
    ],
    'Что мы проверяем',
    'Мы сверяем возможности с документацией авторов, приводим пример, ссылку на источник и сведения о лицензии. В карточке указано, что удалось проверить на практике. Демонстрации используют учебные данные. Перед началом проверьте требования и доступ к программе.',
    'Где хранятся данные',
    'Браузер подбирает программы по публичному каталогу. Вы сами отправляете промпт агенту. Закладки и шаги хранятся в этом браузере. Если хранилище недоступно, они действуют только до закрытия вкладки. Для отдельной копии скачайте TXT.',
    'Подобрать стек'),
 'en': (
    'How EVECTUM Hub works',
    'Describe a task, choose a stack of tools and copy a prompt for your agent. Bookmark a guide at your current step or download it as a TXT file.',
    'From a task to a guide', [
        'Describe your goal, for example “Redesign a website for iPhone”. Choose “Build my stack”. To open one tool directly, enter its name or EH number.',
        'Review each tool’s role. Read the prompt and copy it into your agent’s chat. If clipboard access is blocked, copy the selected text manually.',
        'Open a guide, pick a step and save it. Return to the stack or resume from that step in Saved.'
    ],
    'How we check tools',
    'We check the authors’ documentation and include a practical example, the original source and license information. The guide distinguishes what we tested from what we read. Demos use sample data. Check requirements and access before you start.',
    'Where your data stays',
    'Your browser matches tasks against the public catalog. You decide when to send the prompt to your agent. Bookmarks and steps stay in this browser. If storage is blocked, they last only until the tab closes. Download a TXT file for a separate copy.',
    'Build my stack'),
 'ro': (
    'Cum funcționează EVECTUM Hub',
    'Descrie ce vrei să faci, alege instrumentele și copiază promptul pentru agentul tău. Salvează ghidul la pasul curent sau descarcă-l în format TXT.',
    'De la o idee la un ghid', [
        'Descrie rezultatul dorit, de exemplu „Vreau să refac site-ul pentru iPhone”. Apasă „Alege instrumentele”. Pentru a deschide un singur ghid, scrie numele programului sau codul EH.',
        'Vezi la ce te ajută fiecare program. Citește promptul și copiază-l în conversația cu agentul tău. Dacă browserul blochează copierea, copiază manual textul selectat.',
        'Deschide ghidul, alege un pas și salvează-l. Poți reveni la lista de instrumente sau poți continua de la acel pas din ghidurile salvate.'
    ],
    'Ce verificăm',
    'Consultăm documentația autorilor și includem un exemplu practic, sursa originală și informații despre licență. Precizăm în ghid ce am testat și ce am aflat din documentație. Folosim date fictive în demonstrații. Verifică cerințele și accesul la program înainte de a începe.',
    'Unde se păstrează datele',
    'Browserul caută instrumente în catalogul public. Tu decizi când trimiți promptul agentului. Ghidurile salvate și pașii aleși rămân în acest browser. Dacă stocarea este blocată, le poți folosi doar până închizi fila. Descarcă un fișier TXT pentru a păstra o copie.',
    'Alege instrumentele')
}


def about_page(original, lang):
    title, intro, start, steps, evidence, proof, local, privacy, action = COPY[lang]
    parts = ''.join('<li>' + html.escape(step) + '</li>' for step in steps)
    card_label = {'ru': 'Открыть визитку EVECTUM Hub',
                  'ro': 'Deschide cartea de vizită EVECTUM Hub',
                  'en': 'Open the EVECTUM Hub card'}[lang]
    card_path = '../card/' if lang == 'en' else '../../card/'
    article = (f'<h1>{title}</h1><p>{intro}</p></header><article class="prose">'
               f'<h2>{start}</h2><ol>{parts}</ol><h2>{evidence}</h2><p>{proof}</p>'
               f'<h2>{local}</h2><p>{privacy}</p>'
               f'<p><a href="{card_path}">{card_label}</a></p><a class="primary" href="../">{action}')
    out, count = re.subn(r'<h1>.*?<a class="primary"[^>]*>[^<]*(?=<svg)', lambda m: article,
                         original, flags=re.S)
    out, meta = re.subn(r'(<meta (?:name="description"|property="og:description") content=")[^"]*',
                        lambda m: m[1] + html.escape(intro, quote=True), out)
    if count != 1 or meta != 2:
        raise ValueError('Unexpected About template ' + lang)
    return out
