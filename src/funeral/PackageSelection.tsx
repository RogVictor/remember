'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import { CallbackForm } from '../CallbackForm'

const Selection = createContext<{ message: string; select: (message: string) => void }>({
  message: '', select: () => {},
})

export function PackageSelection({ children }: { children: ReactNode }) {
  const [message, select] = useState('')
  return <Selection.Provider value={{ message, select }}>{children}</Selection.Provider>
}

export function DiscussPackage({ message }: { message: string }) {
  const { select } = useContext(Selection)
  return <a className="btn" href="#callback" onClick={() => select(message)}>Обсудить состав услуг</a>
}

export function FuneralCallback({ source }: { source: string }) {
  const { message } = useContext(Selection)
  return <CallbackForm id="callback" source={source} heading="Получить точный расчёт"
    description="Оставьте номер телефона. Специалист уточнит состав услуг и подготовит индивидуальный расчёт."
    packageMessage={message} />
}
