import * as React from 'react'
import { Body, Head, Heading, Html, Link, Preview, Section, Tailwind, Text } from '@react-email/components'

interface TextMessage {
    preview: string
    title: string
    greeting: string
    link: string
    help: string
}

interface PassportRecoveryTemplateProps {
    domain: string
    token: string
    colorButton: string
    support: string
    textMessage: TextMessage
}

export function PassportRecoveryTemplate({ domain, token, support, colorButton, textMessage }: PassportRecoveryTemplateProps) {
    const resetLink = `${domain}/account/recovery?token=${token}`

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
                        <Link href={resetLink} className={`inline-flex justify-center items-center rounded-full text-sm font-medium text-white bg-[${colorButton}] px-5 py-2`}>
                              {textMessage.link}
                        </Link>
                    </Section>

                    <Section className='text-center mt-8'>
                        <Text className='text-gray-600'>
                            {textMessage.help} {' '}
                            <Link href={`mailto:${support}`} className={`text-[${colorButton}] text-semibold underline`}>{support}</Link>
                        </Text>
                    </Section>
                </Body>
            </Tailwind>
        </Html>
    )
}
