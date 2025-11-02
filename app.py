from flask import Flask, render_template, request, jsonify, session
import json
import os
from datetime import datetime
from password_utils import generate_password, check_password_strength, generate_passphrase

app = Flask(__name__)
app.secret_key = 'your-secret-key-here'  # Замените в продакшене

# Папка для хранения данных
DATA_DIR = 'data'
os.makedirs(DATA_DIR, exist_ok=True)


def save_generation_history(password_data):
    """Сохраняет историю генераций"""
    history_file = os.path.join(DATA_DIR, 'history.json')
    history = []

    # Загружаем существующую историю
    if os.path.exists(history_file):
        with open(history_file, 'r', encoding='utf-8') as f:
            history = json.load(f)

    # Добавляем новую запись
    history.append({
        **password_data,
        'timestamp': datetime.now().isoformat(),
        'id': len(history) + 1
    })

    # Сохраняем только последние 50 записей
    history = history[-50:]

    with open(history_file, 'w', encoding='utf-8') as f:
        json.dump(history, f, ensure_ascii=False, indent=2)


def get_generation_history():
    """Получает историю генераций"""
    history_file = os.path.join(DATA_DIR, 'history.json')
    if os.path.exists(history_file):
        with open(history_file, 'r', encoding='utf-8') as f:
            return json.load(f)
    return []


@app.route('/')
def index():
    """Главная страница"""
    return render_template('index.html')


@app.route('/history')
def history():
    """Страница истории"""
    history_data = get_generation_history()
    return render_template('history.html', history=history_data)


@app.route('/generate', methods=['POST'])
def generate():
    """API endpoint для генерации пароля"""
    try:
        data = request.get_json()

        password_type = data.get('type', 'password')

        if password_type == 'passphrase':
            # Генерация пасфразы
            word_count = data.get('word_count', 4)
            separator = data.get('separator', '-')
            capitalize = data.get('capitalize', True)
            include_numbers = data.get('include_numbers', False)

            password = generate_passphrase(word_count, separator, capitalize, include_numbers)
            strength = 'strong'  # Пасфразы обычно сильные

        else:
            # Генерация обычного пароля
            length = data.get('length', 12)
            uppercase = data.get('uppercase', True)
            lowercase = data.get('lowercase', True)
            digits = data.get('digits', True)
            symbols = data.get('symbols', False)
            exclude_similar = data.get('exclude_similar', False)
            exclude_ambiguous = data.get('exclude_ambiguous', False)

            length = min(max(4, length), 50)
            password = generate_password(
                length=length,
                uppercase=uppercase,
                lowercase=lowercase,
                digits=digits,
                symbols=symbols,
                exclude_similar=exclude_similar,
                exclude_ambiguous=exclude_ambiguous
            )
            strength = check_password_strength(password)

        # Сохраняем в историю
        password_data = {
            'password': password,
            'strength': strength,
            'length': len(password),
            'type': password_type
        }
        save_generation_history(password_data)

        return jsonify(password_data)

    except Exception as e:
        return jsonify({'error': str(e)}), 400


@app.route('/analyze', methods=['POST'])
def analyze():
    """Анализ существующего пароля"""
    try:
        data = request.get_json()
        password = data.get('password', '')

        if not password:
            return jsonify({'error': 'Введите пароль для анализа'}), 400

        strength = check_password_strength(password)
        length = len(password)

        # Дополнительная информация о пароле
        has_upper = any(c.isupper() for c in password)
        has_lower = any(c.islower() for c in password)
        has_digits = any(c.isdigit() for c in password)
        has_symbols = any(not c.isalnum() for c in password)

        # Оценка времени подбора (условная)
        time_to_crack = estimate_crack_time(password)

        return jsonify({
            'strength': strength,
            'length': length,
            'has_upper': has_upper,
            'has_lower': has_lower,
            'has_digits': has_digits,
            'has_symbols': has_symbols,
            'time_to_crack': time_to_crack
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 400


def estimate_crack_time(password):
    """Оценка времени подбора пароля"""
    charset_size = 0
    if any(c.islower() for c in password): charset_size += 26
    if any(c.isupper() for c in password): charset_size += 26
    if any(c.isdigit() for c in password): charset_size += 10
    if any(not c.isalnum() for c in password): charset_size += 32

    # Предполагаем 10^12 попыток в секунду
    attempts_per_second = 10 ** 12
    possible_combinations = charset_size ** len(password)
    seconds = possible_combinations / attempts_per_second

    if seconds < 60:
        return "мгновенно"
    elif seconds < 3600:
        return f"{int(seconds / 60)} минут"
    elif seconds < 86400:
        return f"{int(seconds / 3600)} часов"
    elif seconds < 31536000:
        return f"{int(seconds / 86400)} дней"
    else:
        return f"{int(seconds / 31536000)} лет"


@app.route('/clear-history', methods=['POST'])
def clear_history():
    """Очистка истории генераций"""
    try:
        history_file = os.path.join(DATA_DIR, 'history.json')
        if os.path.exists(history_file):
            os.remove(history_file)
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)