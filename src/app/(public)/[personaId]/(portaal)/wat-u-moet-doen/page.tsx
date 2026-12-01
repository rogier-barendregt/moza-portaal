import type { Metadata } from "next";
import { Heading, Paragraph } from "@/components/rhc";
import { getDemoDoneTasks, getDemoMustTasks, type DemoDoneTask } from "@/demo";
import {
  getActieveOrganisatie,
  getActievePersona,
} from "@/app/(public)/_persona";
import TaskSection from "../_tasks/taskSection";
import DoneTable from "./_doneTable";
import TopicFilter, { isTaskTopic } from "../_tasks/topicFilter";
import PageSearch from "@/layouts/search";
import { taskQuestions } from "@/layouts/search/pageSuggestions";

export const metadata: Metadata = { title: "Wat u moet doen" };

/** The start of a history: obligations that are done, and by whom. */
const DoneSection = ({ tasks }: { tasks: DemoDoneTask[] }) =>
  tasks.length > 0 && (
    <section className="rhc-mox-stack" aria-labelledby="al-gedaan">
      <Heading level={2} id="al-gedaan">
        Al gedaan
      </Heading>
      <DoneTable tasks={tasks} />
    </section>
  );

/** Obligations of this business, the earliest deadline first. */
const MustPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ onderwerp?: string }>;
}) => {
  const [{ onderwerp }, organisation] = await Promise.all([
    searchParams,
    getActievePersona().then(getActieveOrganisatie),
  ]);
  const [tasks, doneTasks] = await Promise.all([
    getDemoMustTasks(organisation),
    getDemoDoneTasks(organisation),
  ]);
  const topic = isTaskTopic(onderwerp) ? onderwerp : undefined;
  const shown = topic ? tasks.filter((task) => task.topic === topic) : tasks;

  return (
    <>
      <Heading level={1}>Wat u moet doen</Heading>
      <PageSearch pageSuggestions={taskQuestions(shown, "/wat-u-moet-doen")} />
      {/* <Paragraph>
        Dit moet uw bedrijf volgens de wet regelen. Wat het eerst moet, staat
        bovenaan.
      </Paragraph> */}

      <div className="rhc-mox-card rhc-mox-grid--gap-2xl">
        <TopicFilter
          basePath="/wat-u-moet-doen"
          tasks={tasks}
          active={topic}
          unit="taken"
        />

        {shown.length === 0 && (
          <Paragraph>
            {topic
              ? "Bij dit onderwerp hoeft u nu niets te doen. Kies een ander onderwerp of bekijk alles."
              : "U hoeft nu niets te doen. Wij laten het u weten als er iets verandert."}
          </Paragraph>
        )}
        <TaskSection
          id="met-datum"
          title="Vóór een vaste datum"
          tasks={shown.filter((task) => task.deadline)}
          openId={shown[0]?.id}
        />
        <TaskSection
          id="zonder-datum"
          title="Zonder vaste datum"
          tasks={shown.filter((task) => !task.deadline)}
          openId={shown[0]?.id}
        />
        {!topic && <DoneSection tasks={doneTasks} />}
      </div>
    </>
  );
};

export default MustPage;
