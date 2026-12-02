import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { contactForm } from '../src/endpoints/seed/contact-form'

async function main() {
  const payload = await getPayload({ config })

  try {
    const existing = await payload.find({
      collection: 'forms',
      limit: 1,
      pagination: false,
      where: { title: { equals: 'Contact Form' } },
    })

    if (existing.docs.length) {
      console.log(`Contact Form already exists (ID: ${existing.docs[0].id}).`)
      return
    }

    const { createdAt: _createdAt, updatedAt: _updatedAt, ...data } = contactForm
    const form = await payload.create({
      collection: 'forms',
      data: {
        ...data,
        // Save submissions without attempting delivery through an unconfigured email adapter.
        emails: [],
        fields: [
          { blockType: 'text', name: 'full-name', label: 'Full Name', required: true, width: 100 },
          { blockType: 'email', name: 'email', label: 'Email', required: true, width: 100 },
          { blockType: 'text', name: 'phone', label: 'Phone', required: false, width: 100 },
          { blockType: 'textarea', name: 'message', label: 'Message', required: true, width: 100 },
        ],
        submitButtonLabel: 'Send enquiry',
      },
    })

    console.log(`Created Contact Form (ID: ${form.id}). Email notifications are disabled.`)
  } finally {
    await payload.destroy()
  }
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error)
    process.exit(1)
  },
)
