"""Helpers to cut top-level JS statements out of the single-line 29.9MB HTML scripts."""
import re, json

def stmt_end(s, i):
    """i points at start of a statement. Return index just after the terminating ';' at depth 0."""
    depth = 0
    j = i
    n = len(s)
    quote = None
    while j < n:
        c = s[j]
        if quote:
            if c == '\\':
                j += 2
                continue
            if c == quote:
                quote = None
            j += 1
            continue
        if c in '"\'`':
            quote = c
            j += 1
            continue
        if c in '([{':
            depth += 1
        elif c in ')]}':
            depth -= 1
        elif c == ';' and depth == 0:
            return j + 1
        j += 1
    raise ValueError('unterminated statement')

def cut(s, anchor, name=None):
    """Remove the statement starting at anchor; return (new_s, statement_text)."""
    i = s.find(anchor)
    if i < 0:
        raise ValueError('anchor not found: ' + anchor[:60])
    end = stmt_end(s, i)
    return s[:i] + s[end:], s[i:end]

def cut_all(s, anchor):
    out = []
    while True:
        i = s.find(anchor)
        if i < 0:
            return s, out
        end = stmt_end(s, i)
        out.append(s[i:end])
        s = s[:i] + s[end:]

def obj_literal(statement):
    """Return the object literal text from 'const X=...;' / 'Object.assign(X,{...});'."""
    i = statement.find('{')
    if i < 0:
        raise ValueError('no object literal')
    depth = 0
    quote = None
    j = i
    while j < len(statement):
        c = statement[j]
        if quote:
            if c == '\\':
                j += 2
                continue
            if c == quote:
                quote = None
            j += 1
            continue
        if c in '"\'`':
            quote = c
        elif c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0:
                return statement[i:j+1]
        j += 1
    raise ValueError('unbalanced')

def rep(s, a, b, n=1):
    c = s.count(a)
    if c != n:
        raise ValueError('anchor %r expected %d got %d' % (a[:100], n, c))
    return s.replace(a, b)
