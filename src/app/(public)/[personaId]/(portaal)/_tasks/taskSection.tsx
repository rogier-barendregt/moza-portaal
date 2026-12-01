import { AccordionProvider, Heading, VisuallyHidden } from "@/components/rhc";
import type { DemoTask } from "@/demo";
import { formatDatum } from "../berichtenbox/_formatDatum";
import { hasBadges, TaskBadges, TaskDetails } from "./taskItem";

/**
 * A group of tasks with a heading, each task as an accordion section. The id
 * of a task is the anchor; the badges stand in the heading of the section.
 */
const TaskSection = ({
  id,
  title,
  tasks,
  openId,
}: {
  id: string;
  title: string;
  tasks: DemoTask[];
  /** The task whose section starts open. */
  openId?: string;
}) =>
  tasks.length > 0 && (
    <section className="rhc-mox-stack" aria-labelledby={id}>
      <Heading level={2} id={id} className="rhc-mox-group-heading">
        {title}
      </Heading>
      <AccordionProvider
        headingLevel={3}
        sections={tasks.map((task) => ({
          id: task.id,
          expanded: task.id === openId,
          label: (
            <>
              <span>
                {task.deadline
                  ? `${task.title}, uiterlijk ${formatDatum(task.deadline)}`
                  : task.title}
              </span>
              {hasBadges(task) && (
                <span className="rhc-mox-cluster">
                  {/* A pause between title and status for screen readers. */}
                  <VisuallyHidden>, </VisuallyHidden>
                  <TaskBadges task={task} />
                </span>
              )}
            </>
          ),
          body: <TaskDetails task={task} badges={false} />,
        }))}
      />
    </section>
  );

export default TaskSection;
