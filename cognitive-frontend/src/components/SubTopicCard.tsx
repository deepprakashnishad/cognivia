import React from 'react';
import { Link } from 'react-router-dom';
import { gradeOrderToCode } from '../constants/grading';

interface SubTopicCardProps {
  subTopic: {
    name: string;
    description: string;
    realWorldContext: string;
    allowedResources: string[];
    complexity: string;
    keywords: string[];
  };
  index: number;
  topicId: string;
  grade: number;
}

const SubTopicCard: React.FC<SubTopicCardProps> = ({ subTopic, index, topicId, grade }) => {
  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'basic': return 'text-green-600 bg-green-50 dark:bg-green-900/20';
      case 'intermediate': return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20';
      case 'advanced': return 'text-orange-600 bg-orange-50 dark:bg-orange-900/20';
      case 'expert': return 'text-red-600 bg-red-50 dark:bg-red-900/20';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  return (
    <div className="border border-border rounded-lg p-5 hover:border-primary transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-sm font-bold text-primary bg-primary/10 rounded-full w-7 h-7 flex items-center justify-center">
              {index + 1}
            </span>
            <h4 className="text-lg font-semibold text-primary">{subTopic.name}</h4>
          </div>
        </div>
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getComplexityColor(subTopic.complexity)}`}>
          {subTopic.complexity}
        </span>
      </div>
      
      <p className="text-secondary mb-3">{subTopic.description}</p>
      
      <div className="bg-blue-50 dark:bg-blue-900/10 rounded-lg p-3 mb-3">
        <div className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">
          🌍 Real-World Context
        </div>
        <div className="text-sm text-secondary">{subTopic.realWorldContext}</div>
      </div>

      <div className="flex flex-wrap gap-4 text-sm mb-4">
        <div>
          <span className="text-secondary font-medium">Keywords: </span>
          <span className="text-tertiary">
            {subTopic.keywords.join(', ')}
          </span>
        </div>
        <div>
          <span className="text-secondary font-medium">Resources: </span>
          <span className="text-tertiary">
            {subTopic.allowedResources.join(', ')}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 mt-4 pt-4 border-t border-border">
        <Link
          to={`/student/questions?topicId=${topicId}&grade=${gradeOrderToCode(grade) ?? grade}&subTopic=${encodeURIComponent(subTopic.name)}`}
          className="btn btn-outline flex-1 text-center"
        >
          📚 View Questions
        </Link>
        <Link
          to={`/student/questions/generate?topicId=${topicId}&grade=${gradeOrderToCode(grade) ?? grade}&subTopic=${encodeURIComponent(subTopic.name)}`}
          className="btn btn-primary flex-1 text-center"
        >
          ✨ Generate Question
        </Link>
      </div>
    </div>
  );
};

export default SubTopicCard;
