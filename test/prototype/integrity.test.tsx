import { fireEvent, render, screen } from '@testing-library/react';
import { existsSync } from 'node:fs';
import path from 'node:path';

import { defineFlow, screenFile } from '@/components/prototype/define';
import { isNavigable, openNotesOn, pathTo } from '@/components/prototype/graph';
import { ProtoLink } from '@/components/prototype/proto-link';
import { ProtoProvider } from '@/components/prototype/provider';
import { ScreenStack } from '@/components/prototype/screen-stack';
import { prototypes } from '@/prototypes';
import { flows } from '@/prototypes/flows';

const root = path.resolve(__dirname, '../..');

function expectSigned({ by, date }: { by: string; date: string }, where: string) {
  expect(by.trim(), `${where} has no author`).not.toBe('');
  expect(date, `${where} needs a YYYY-MM-DD date`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10), where).toBe(date);
}

it('lists the same prototypes, in the same order, in flows.ts and index.ts', () => {
  expect(prototypes.map(prototype => prototype.flow)).toEqual(flows);
});

describe.each(prototypes.map(prototype => [prototype.flow.id, prototype] as const))(
  'prototype %s',
  (_, { flow, screens }) => {
    const ids = new Set(Object.keys(flow.screens));

    it('points only at screens that exist', () => {
      const missing = [
        flow.initialScreen,
        ...(flow.roots ?? []),
        ...flow.flows.flatMap(sequence => sequence.steps),
        ...flow.links.flatMap(link => [link.from, link.to]),
        ...(flow.notes ?? []).map(note => note.on),
        ...Object.values(flow.screens).flatMap(screen => (screen.over ? [screen.over] : [])),
      ].filter(id => !ids.has(id));
      expect(missing).toEqual([]);
    });

    it('gives links unique ids and every conditional link its condition', () => {
      const linkIds = flow.links.map(link => link.id);
      expect(new Set(linkIds).size).toBe(linkIds.length);
      expect(flow.links.filter(link => link.kind === 'conditional' && !link.when)).toEqual([]);
    });

    it('opens every overlay over a screen, and only overlays', () => {
      for (const [id, screen] of Object.entries(flow.screens)) {
        expect(Boolean(screen.presentation), id).toBe(Boolean(screen.over));
      }
    });

    it('signs and dates every note', () => {
      for (const note of flow.notes ?? []) {
        expectSigned(note, `${note.on}: ${note.text.slice(0, 40)}`);
      }
    });

    it('agrees only to built screens with nothing open, signed and dated', () => {
      for (const [id, screen] of Object.entries(flow.screens)) {
        if (!screen.agreed) continue;
        expectSigned(screen.agreed, `${id}'s agreement`);
        expect(screen.stub, `${id} isn't built, so it can't be agreed`).toBeFalsy();
        expect(
          openNotesOn(flow, id).map(note => `${note.kind}: ${note.text.slice(0, 60)}`),
          `${id} is agreed but still has open notes`
        ).toEqual([]);
      }
    });

    it('declares a starting value for every knob', () => {
      for (const knob of flow.knobs ?? []) expect(flow.state, knob.key).toHaveProperty(knob.key);
    });

    it('has a component and a file for every built screen', () => {
      for (const [id, screen] of Object.entries(flow.screens)) {
        if (screen.stub) continue;
        expect(screens[id], `${id} has no component`).toBeDefined();
        const file = screenFile(flow.id, id);
        expect(existsSync(path.join(root, file)), `${file} is missing`).toBe(true);
      }
    });

    it('links each step of a flow to the next', () => {
      for (const sequence of flow.flows) {
        sequence.steps.slice(1).forEach((step, index) => {
          const from = sequence.steps[index];
          const linked = flow.links.some(
            link => isNavigable(link) && link.from === from && link.to === step
          );
          expect(
            linked || flow.roots?.includes(step),
            `${sequence.id}: nothing leads from ${from} to ${step}`
          ).toBe(true);
        });
      }
    });

    it.each(Object.keys(flow.screens).filter(id => !flow.screens[id]?.stub))(
      'renders %s with a trigger for every link out of it',
      id => {
        const stack = pathTo(flow, id);
        render(
          <ProtoProvider
            embed='canvas'
            flow={flow}
            stack={stack}
            state={flow.state}
            onStackChange={() => {}}
            onStateChange={() => {}}
          >
            <ScreenStack screens={screens} />
          </ProtoProvider>
        );
        const triggers = new Set(
          [...document.querySelectorAll('[data-proto-link]')].map(element =>
            element.getAttribute('data-proto-link')
          )
        );
        const outbound = flow.links.filter(link => isNavigable(link) && link.from === id);
        for (const link of outbound) {
          expect(triggers.has(link.id), `${id} renders no trigger for ${link.id}`).toBe(true);
        }
      }
    );
  }
);

describe('ProtoLink', () => {
  const flow = defineFlow({
    id: 'tiny',
    title: 'Tiny',
    device: 'desktop',
    initialScreen: 'a',
    state: {},
    screens: { a: { title: 'A' }, b: { title: 'B' } },
    flows: [{ id: 'main', title: 'Main', steps: ['a', 'b'] }],
    links: [{ id: 'a.b', from: 'a', to: 'b', kind: 'navigate' }],
  });

  function renderLink(props: { when?: boolean; onClick?: (event: React.MouseEvent) => void }) {
    const onStackChange = vi.fn();
    render(
      <ProtoProvider
        embed='live'
        flow={flow}
        stack={['a']}
        state={{}}
        onStackChange={onStackChange}
        onStateChange={() => {}}
      >
        <ProtoLink link='a.b' when={props.when}>
          <button type='button' onClick={props.onClick}>
            Next
          </button>
        </ProtoLink>
      </ProtoProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    return onStackChange;
  }

  it('follows its link', () => {
    expect(renderLink({})).toHaveBeenCalledWith(['a', 'b']);
  });

  it('stays put while its condition is false', () => {
    expect(renderLink({ when: false })).not.toHaveBeenCalled();
  });

  it('lets the child cancel', () => {
    expect(renderLink({ onClick: event => event.preventDefault() })).not.toHaveBeenCalled();
  });
});
