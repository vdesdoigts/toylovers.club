import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { InterviewList } from "./interview-list";

const meta: Meta<typeof InterviewList> = {
  title: "Organisms/InterviewList",
  component: InterviewList,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "A responsive grid linking to every interview, showing its cover photo, the photographer's name and the publication date.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    interviews: {
      control: { type: "object" },
      description: "The interviews to list, newest first",
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    interviews: [
      {
        slug: "valzuji",
        title: "Alexandra Wiame",
        publishedAt: "2020-09-04",
        cover: {
          src: "/lovers/valzuji/valzuji_1.jpg",
          alt: "Batman",
          width: 1080,
          height: 754,
        },
      },
      {
        slug: "geppetoyz",
        title: "Valentin Phoreau",
        publishedAt: "2020-08-21",
        cover: {
          src: "/lovers/valzuji/valzuji_2.jpg",
          alt: "Dinosaur",
          width: 1080,
          height: 754,
        },
      },
      {
        slug: "barnatoys",
        title: "Pierre-Antoine",
        publishedAt: "2020-08-07",
        cover: {
          src: "/lovers/valzuji/valzuji_bobba_1.jpg",
          alt: "Clown",
          width: 1080,
          height: 754,
        },
      },
    ],
  },
};

export const WithoutCover: Story = {
  args: {
    interviews: [
      {
        slug: "upcoming",
        title: "Upcoming Photographer",
        publishedAt: "2026-12-18",
      },
    ],
  },
};
