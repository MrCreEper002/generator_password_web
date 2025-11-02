import secrets
import string
import random

# Списки слов для пасфраз (упрощенный вариант)
WORDS_LIST = [
    'apple', 'brave', 'cloud', 'dragon', 'eagle', 'forest', 'garden', 'happy',
    'island', 'jolly', 'kingdom', 'lucky', 'mountain', 'noble', 'ocean', 'peace',
    'quiet', 'river', 'sunny', 'tiger', 'unique', 'victory', 'wonder', 'yellow',
    'zenith', 'alpha', 'beta', 'gamma', 'delta', 'echo', 'foxtrot', 'golf'
]


def generate_password(length=12, uppercase=True, lowercase=True, digits=True,
                      symbols=False, exclude_similar=False, exclude_ambiguous=False):
    """Генерация безопасного пароля"""
    characters = ''

    if uppercase:
        if exclude_similar:
            characters += ''.join(c for c in string.ascii_uppercase if c not in 'IO')
        else:
            characters += string.ascii_uppercase

    if lowercase:
        if exclude_similar:
            characters += ''.join(c for c in string.ascii_lowercase if c not in 'il')
        else:
            characters += string.ascii_lowercase

    if digits:
        if exclude_similar:
            characters += ''.join(c for c in string.digits if c not in '01')
        else:
            characters += string.digits

    if symbols:
        if exclude_ambiguous:
            characters += '!@#$%&*+-=?'
        else:
            characters += '!@#$%^&*()_+-=[]{}|;:,.<>?`~'

    # Если не выбрано ни одного типа символов, используем буквы и цифры
    if not characters:
        characters = string.ascii_letters + string.digits

    # Проверяем, что есть хотя бы один символ каждого выбранного типа
    password_chars = []

    if uppercase:
        password_chars.append(secrets.choice(string.ascii_uppercase))
    if lowercase:
        password_chars.append(secrets.choice(string.ascii_lowercase))
    if digits:
        password_chars.append(secrets.choice(string.digits))
    if symbols and characters:
        symbol_chars = ''.join(c for c in characters if not c.isalnum())
        if symbol_chars:
            password_chars.append(secrets.choice(symbol_chars))

    # Добираем остальные символы
    remaining_length = length - len(password_chars)
    if remaining_length > 0:
        password_chars.extend(secrets.choice(characters) for _ in range(remaining_length))

    # Перемешиваем
    secrets.SystemRandom().shuffle(password_chars)

    return ''.join(password_chars)


def generate_passphrase(word_count=4, separator='-', capitalize=True, include_numbers=False):
    """Генерация пасфразы из слов"""
    words = [secrets.choice(WORDS_LIST) for _ in range(word_count)]

    if capitalize:
        words = [word.capitalize() for word in words]

    passphrase = separator.join(words)

    if include_numbers:
        # Добавляем случайное число в конец
        passphrase += str(secrets.randbelow(90) + 10)

    return passphrase


def check_password_strength(password):
    """Проверка сложности пароля"""
    if not password:
        return 'very-weak'

    score = 0

    # Длина
    if len(password) >= 16:
        score += 3
    elif len(password) >= 12:
        score += 2
    elif len(password) >= 8:
        score += 1

    # Разнообразие символов
    if any(c.islower() for c in password):
        score += 1
    if any(c.isupper() for c in password):
        score += 1
    if any(c.isdigit() for c in password):
        score += 1
    if any(not c.isalnum() for c in password):
        score += 2  # Спецсимволы дают больше очков

    # Проверка на последовательности и повторения
    if has_sequences(password):
        score -= 1
    if has_repeats(password):
        score -= 1

    # Оценка
    if score >= 7:
        return 'very-strong'
    elif score >= 5:
        return 'strong'
    elif score >= 3:
        return 'medium'
    elif score >= 1:
        return 'weak'
    else:
        return 'very-weak'


def has_sequences(password):
    """Проверяет наличие последовательностей"""
    for i in range(len(password) - 2):
        if (ord(password[i]) + 1 == ord(password[i + 1]) and
                ord(password[i + 1]) + 1 == ord(password[i + 2])):
            return True
    return False


def has_repeats(password):
    """Проверяет наличие повторяющихся символов"""
    for i in range(len(password) - 2):
        if password[i] == password[i + 1] == password[i + 2]:
            return True
    return False