import type { ArticleSummary } from "@/lib/mdx";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { InterviewCounter } from "./interview-counter";

const mockArticles: ArticleSummary[] = [
  { slug: "lighting-techniques", title: "Mastering Lighting Techniques" },
  { slug: "behind-the-scenes", title: "Behind the Scenes: Creative Process" },
  { slug: "photography-spotlight", title: "Photography Spotlight" },
];

const meta: Meta<typeof InterviewCounter> = {
  title: "Organisms/InterviewCounter",
  component: InterviewCounter,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Shows the position of the current interview among all interviews and links to the interviews index.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    articles: {
      control: { type: "object" },
      description: "Slug and title of every interview, newest first",
    },
  },
  args: {
    articles: mockArticles,
  },
  decorators: [
    (Story) => (
      <div className="bg-black text-white p-4">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const OnHomepage: Story = {
  parameters: {
    nextjs: { navigation: { pathname: "/" } },
  },
};

export const OnInterview: Story = {
  parameters: {
    nextjs: { navigation: { pathname: "/interviews/behind-the-scenes" } },
  },
};

export const OnInterviewsIndex: Story = {
  parameters: {
    nextjs: { navigation: { pathname: "/interviews" } },
  },
};
