import {LockIcon} from '@sanity/icons'
import {defineField, defineType} from 'sanity'

// the password page: before the gallery opens, the site shows only the bow and its card,
// "lorem ipsum art group is not open yet.", at every address. this document lives at the
// id "secret.passwordPage": the dataset is public, and sanity never shows a document with
// a dot in its id to anyone without a token, so the password stays here. (the site reads
// it with its viewer token; see site/src/lib/server/gate.ts.)
export const passwordPage = defineType({
  name: 'passwordPage',
  title: 'Password page',
  type: 'document',
  icon: LockIcon,
  fields: [
    defineField({
      name: 'letter',
      type: 'richText',
      description:
        'What the card says. A blank line between paragraphs (Enter), a line break inside one (Shift+Enter). Keep it short: it has to fit on the card. Under it, the site always adds “tell me when it opens”.',
    }),
    defineField({
      name: 'on',
      title: 'Show the password page',
      type: 'boolean',
      initialValue: false,
      description:
        'On: visitors see only the “not open yet” card, at every address, and can leave their email to hear when it opens (it goes on the newsletter list). Off: the site is open to everyone. Publish to apply. It reaches the site within about a minute.',
    }),
    defineField({
      name: 'password',
      type: 'string',
      description:
        'To get in, click “enter with password” in the corner of the card. Whoever has it sees the whole site in that browser for 30 days. Change it and everyone has to enter the new one. Only people in this studio can read it. The studio’s Preview tab always gets in without it.',
      validation: (r) => [
        r.custom((value: string | undefined, {document}) =>
          document?.on && !value?.trim() ? 'Set a password, or nobody can get in.' : true,
        ),
        r.min(8).warning('Longer is safer: 8 characters or more.'),
      ],
    }),
  ],
  preview: {
    select: {on: 'on'},
    prepare: ({on}) => ({
      title: 'Password page',
      subtitle: on ? 'On: the site is closed' : 'Off: the site is open',
    }),
  },
})
