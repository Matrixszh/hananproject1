import React from 'react';
import { AlertTriangle, Shield, X } from 'lucide-react';

interface DisclaimerModalProps {
  onAccept: () => void;
}

const DisclaimerModal: React.FC<DisclaimerModalProps> = ({ onAccept }) => {
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-700">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center mb-6">
            <div className="bg-amber-600 p-3 rounded-full mr-4">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white">Important Legal Notice</h2>
          </div>

          {/* Content */}
          <div className="space-y-6 text-gray-300">
            <div className="bg-red-900/30 border border-red-600 rounded-lg p-4">
              <h3 className="text-red-400 font-semibold mb-2 flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Ethical Use Requirements
              </h3>
              <ul className="text-red-200 text-sm space-y-1">
                <li>• This tool is for legitimate research and educational purposes only</li>
                <li>• Do not use for stalking, harassment, or malicious activities</li>
                <li>• Respect privacy rights and applicable laws in your jurisdiction</li>
                <li>• Obtain proper consent when required</li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-3">Legal Compliance</h3>
              <p className="text-sm leading-relaxed">
                By using this application, you acknowledge that you are responsible for ensuring 
                your use complies with all applicable laws, including but not limited to:
              </p>
              <ul className="mt-2 text-sm space-y-1">
                <li>• Data protection regulations (GDPR, CCPA, etc.)</li>
                <li>• Computer fraud and abuse laws</li>
                <li>• Privacy and surveillance laws</li>
                <li>• Terms of service of third-party platforms</li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-3">Data Sources</h3>
              <p className="text-sm leading-relaxed">
                This application only searches publicly available information and does not:
              </p>
              <ul className="mt-2 text-sm space-y-1">
                <li>• Access private or protected databases</li>
                <li>• Perform unauthorized data breaches</li>
                <li>• Collect information through deceptive means</li>
                <li>• Store or retain searched information</li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-3">Disclaimer</h3>
              <p className="text-sm leading-relaxed">
                The developers of this application are not responsible for misuse of this tool. 
                Users assume full responsibility for their actions and any consequences thereof. 
                Information provided may not be accurate, complete, or up-to-date.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-slate-700">
            <button
              onClick={onAccept}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 flex items-center"
            >
              <Shield className="w-5 h-5 mr-2" />
              I Understand and Agree
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DisclaimerModal;