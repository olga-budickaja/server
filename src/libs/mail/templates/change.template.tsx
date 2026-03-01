/* eslint-disable prettier/prettier */
import { Body, Head, Heading, Link, Preview, Section, Tailwind, Text } from '@react-email/components'
import { Html } from '@react-email/html'
import * as React from 'react'

interface TextMessagePin {
    title: string
    info: string
}

interface TextMessage {
    preview: string
    title: string
    greeting: string
    help: string
    link: string
    pin?: TextMessagePin
}

interface ChangeTemplateProps {
    pin: string
    support: string
    colorButton: string
    textMessage: TextMessage
}

const ChangeTemplate = ({pin, support, colorButton, textMessage}: ChangeTemplateProps) => {
    return (
        <Html>
            <Head />
            <Preview>
                {textMessage.preview}
            </Preview>
            <Tailwind>
                <Body className='max-w-2xl mx-auto p-4 bg-slate-50'>
                    <Section className='text-center mb-8'>
                        <Heading className='text-3xl text-black font-bold'>
                            {textMessage.title}
                        </Heading>
                        <Text className='text-base text-black'>
                            {textMessage.greeting}
                        </Text>
                    </Section>
                    {textMessage.pin && (
                        <Section className='bg-gray-100 rounded-lg p-4 text-center mb-6'>
                            <Heading className='text-2xl text-black font-semibold'>{textMessage.pin.title}</Heading>
                            <Heading className='text-3xl text-black font-semibold'>{pin}</Heading>
                            <Text className='text-black'>{textMessage.pin.info}</Text>
                        </Section>
                    )}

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

export default ChangeTemplate
