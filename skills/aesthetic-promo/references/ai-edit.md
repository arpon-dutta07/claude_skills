# AI edit of a background (paid, ask first)

Used when a photo is right except its props. On the Doomsday reel: vidIQ `vidiq_image_generate`, reference image = the Unsplash photo URL, `aspectRatio` 9:16, two prompts as `setKind: "versions"`, 12 credits each (check `vidiq_balance` first and quote the total). Any image-edit tool works the same way.

Prompt that worked (version A, chosen):

> Edit this exact photo, keeping it photorealistic with the same camera angle, the same curved ultrawide monitor, the same monitor light bar and webcam on top, the same warm orange backlight glow on the wall, and the same dark moody room. The monitor now stands on a sleek black metal monitor stand with a central neck and a wide foot resting on the desk, clearly visible below the screen. Remove the closed MacBook, the white desk shelf, and both keyboards under the shelf. On a large black desk mat in front of the monitor: one black mechanical gaming keyboard with soft subtle RGB key lighting, and one black gaming mouse to its right. Keep the small succulent plant in a white pot on the right side of the desk, plus a few tasteful aesthetic desk items: a small black wireless earbuds case and a ceramic mug. Clean, uncluttered, premium desk setup photo. The monitor screen stays a plain bright white glowing screen with nothing on it. No text, no logos.

Name every prop to remove and every prop to add, keep camera, light and room "the same", and always ask for the plain white screen: the kit then finds the screen edge pixel-exact (`"whiteScreen": true` in `setups.json`). The result came back 1152x2048, already 9:16.
