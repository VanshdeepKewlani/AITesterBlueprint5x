export function fillTemplate(body, { company = '', role = '', contact = '' }) {
  return body
    .replaceAll('{company}', company)
    .replaceAll('{role}', role)
    .replaceAll('{contact}', contact)
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  }
}
