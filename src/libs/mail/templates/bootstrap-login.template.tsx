import * as React from 'react'
import { Body, Head, Heading, Html, Link, Preview, Section, Tailwind, Text } from '@react-email/components'

interface TextMessage {
    preview: string
    title: string
    greeting: string
    link: string
    help: string
}

interface BoottstrapLoginTemplateProps {
    domain: string
    token: string
    support: string
    colorButton: string
    textMessage: TextMessage
}

export function BoottstrapLoginTemplate({ domain, support, token, colorButton, textMessage }: BoottstrapLoginTemplateProps) {
    const verificationLink = `${domain}/bootstrap-login?token=?token=${token}`

    return (
        <Html>
            <Head />
            <Preview>{textMessage.preview}</Preview>
            <Tailwind>
                <Body className='max-w-2xl mx-auto p-6 bg-slate-50'>
                    <Section className='text-center mb-8'>
                        <Heading className='text-3xl text-black font-bold'>
                            {textMessage.title}
                        </Heading>
                        <Text className='text-base text-black'>{textMessage.greeting}</Text>
                        <Link href={verificationLink} className={`inline-flex justify-center items-center rounded-full text-sm font-medium text-white bg-[${colorButton}] text-semibold px-5 py-2`}>
                              {textMessage.link}
                        </Link>
                    </Section>

                    <Section className='text-center mt-8'>
                        <Text className='text-gray-600'>
                            {textMessage.help} {' '}
                            <Link href={`mailto:${support}`} className={`text-[${colorButton}] underline`}>{support}</Link>
                        </Text>
                    </Section>
                </Body>
            </Tailwind>
        </Html>
    )
}
